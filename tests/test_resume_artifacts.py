from html.parser import HTMLParser
import json
from pathlib import Path
import re
import unittest

from docx import Document
from pypdf import PdfReader


class ResumeParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.resume = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "article" and dict(attrs).get("class") == "resume-sheet":
            self.resume = True

    def handle_endtag(self, tag):
        if tag == "article":
            self.resume = False

    def handle_data(self, data):
        if self.resume:
            self.parts.append(data)


def compact(text):
    return re.sub(r"\s+", " ", text).strip()


class ResumeArtifacts(unittest.TestCase):
    def test_all_formats_match_and_keep_personal_details_out(self):
        resumes = Path("dist/resume")
        variants = list(resumes.glob("*/resume.txt"))
        self.assertEqual(len(variants), 9, "Run npm run build before verifying generated résumés")
        forbidden = re.compile(r"[\w.%+-]+@[\w.-]+\.[a-z]{2,}|\+91[ ()\d-]{8,}", re.I)
        history = json.loads(Path("content/history.json").read_text())
        public_resume = json.loads(Path("content/resume.json").read_text())
        private_facts = [row["organization"] for row in history["experience"] + history["education"]
                         if not row["public"] or row["verification"] == "unverified"]
        private_facts += [row["name"] for row in history["certifications"]
                          if row["id"] not in public_resume["certifications"]]
        for text in variants:
            with self.subTest(variant=text.parent.name):
                expected = compact(text.read_text())
                directory = text.parent
                pdf = PdfReader(directory / "resume.pdf")
                self.assertEqual(len(pdf.pages), 2)
                entry = json.loads((directory / "resume.json").read_text())
                self.assertEqual(pdf.pages[1].extract_text().splitlines()[0], entry["pageBreakBefore"])
                self.assertGreaterEqual(len(pdf.pages[1].extract_text().split()), 195)
                self.assertTrue(all(page.extract_text().strip() for page in pdf.pages))
                pdf_text = compact(" ".join(re.sub(r"^-[ \t]*", "", page.extract_text(), flags=re.M)
                                            for page in pdf.pages))
                docx = Document(directory / "resume.docx")
                projects = next(records for heading, records, *_ in entry["sections"] if heading == "Selected Projects")
                expected_links = entry["links"] + [project["url"] for project in projects]
                page_breaks = [paragraph.text for paragraph in docx.paragraphs if paragraph.paragraph_format.page_break_before]
                self.assertEqual(page_breaks, [entry["pageBreakBefore"]])
                docx_links = [link.url for paragraph in docx.paragraphs for link in paragraph.hyperlinks]
                self.assertEqual(docx_links, expected_links)
                pdf_links = [annotation.get_object()["/A"]["/URI"] for page in pdf.pages
                             for annotation in page.get("/Annots", [])]
                self.assertEqual(pdf_links, expected_links)
                docx_text = compact(" ".join(para.text for para in docx.paragraphs))
                html = ResumeParser()
                html.feed((directory / "index.html").read_text())
                html_text = compact(" ".join(html.parts))
                self.assertEqual(pdf_text, expected)
                self.assertEqual(docx_text, expected)
                self.assertEqual(html_text, expected)
                self.assertIsNone(forbidden.search(expected))
                self.assertIn("Senior Data Engineer — Tata Consultancy Services", expected)
                self.assertIn("Certifications (self-reported)", expected)
                self.assertRegex(expected, r"Professional Experience Senior Data Engineer")
                self.assertLess(expected.index("Professional Experience"), expected.index("Selected Projects"))
                self.assertIn("Technology Analyst — Infosys Limited", expected)
                self.assertIn("English — Duolingo English Test 140/160", expected)
                for fact in private_facts:
                    self.assertNotIn(fact, expected)
        root = resumes.parent
        for name, target in (("resume.pdf", "resume.pdf"), ("Santosh_Jammi_CV.docx", "resume.docx")):
            expected = (resumes / "general" / target).read_bytes()
            self.assertEqual((root / name).read_bytes(), expected)
            self.assertEqual((root / "public-resume" / name).read_bytes(), expected)
