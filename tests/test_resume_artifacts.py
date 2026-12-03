from html.parser import HTMLParser
import json
from pathlib import Path
import re
import unittest

from docx import Document
from docx.table import Table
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
                self.assertEqual(pdf.pages[1].extract_text().splitlines()[0], entry["pageBreakBefore"].upper())
                self.assertGreaterEqual(len(pdf.pages[1].extract_text().split()), 195)
                self.assertTrue(all(page.extract_text().strip() for page in pdf.pages))
                page_texts = []
                for number, page in enumerate(pdf.pages, 1):
                    body, name, headline, number_text = page.extract_text().strip().rsplit("\n", 3)
                    self.assertEqual((name, headline, number_text), (entry["name"], entry["headline"], f"{number} / 2"))
                    page_texts.append(re.sub(r"^[ \t]*[•\x7f][ \t]*", "", body, flags=re.M))
                pdf_text = compact(" ".join(page_texts)).replace(" · ", " ")
                for heading in ["Professional Summary", *(section[0] for section in entry["sections"])]:
                    pdf_text = pdf_text.replace(heading.upper(), heading, 1)
                docx = Document(directory / "resume.docx")
                credentials, skills = docx.tables
                self.assertEqual(len(credentials.columns), 3)
                self.assertEqual(len(skills.columns), 2)
                expected_links = entry["links"]
                page_breaks = [paragraph.text for paragraph in docx.paragraphs if paragraph.paragraph_format.page_break_before]
                self.assertEqual(page_breaks, [entry["pageBreakBefore"]])
                docx_links = [link.url for paragraph in docx.paragraphs for link in paragraph.hyperlinks]
                self.assertEqual(docx_links, expected_links)
                pdf_links = [annotation.get_object()["/A"]["/URI"] for page in pdf.pages
                             for annotation in page.get("/Annots", [])]
                self.assertEqual(pdf_links, expected_links)
                docx_parts = []
                for block in docx.iter_inner_content():
                    if isinstance(block, Table):
                        docx_parts.extend(cell.text for row in block.rows for cell in row.cells)
                    else:
                        docx_parts.append(block.text)
                docx_text = compact(" ".join(docx_parts)).replace(" · ", " ")
                html = ResumeParser()
                html.feed((directory / "index.html").read_text())
                html_text = compact(" ".join(html.parts)).replace(" · ", " ")
                display = expected
                for item in entry["contact"]:
                    display = display.replace(item["url"], item["label"], 1)
                for section in entry["sections"]:
                    if len(section) == 3 and section[2] in {"credentials", "skills"}:
                        for line in section[1]:
                            display = display.replace(line, line.replace(" — ", " ", 1), 1)
                self.assertEqual(pdf_text, display)
                self.assertEqual(docx_text, display)
                self.assertEqual(html_text, display)
                self.assertIsNone(forbidden.search(expected))
                self.assertIn("Senior Data Engineer, Tata Consultancy Services", expected)
                self.assertIn("Certifications", expected)
                self.assertNotIn("self-reported", expected.lower())
                self.assertRegex(expected, r"Professional Experience Senior Data Engineer")
                self.assertNotIn("Selected Projects", expected)
                self.assertLess(expected.index("Professional Experience"), expected.index("Certifications"))
                self.assertLess(expected.index("Certifications"), expected.index("Skills"))
                self.assertLess(expected.index("Skills"), expected.index("Technical Skills"))
                self.assertIn("Infosys Limited Technology Analyst", expected)
                self.assertEqual(expected.count("Infosys Limited"), 1)
                self.assertGreaterEqual(len(entry["summaryBullets"]), 2)
                self.assertIn("English — Duolingo - 140/160", expected)
                for fact in private_facts:
                    self.assertNotIn(fact, expected)
        root = resumes.parent
        for name, target in (("resume.pdf", "resume.pdf"), ("Santosh_Jammi_CV.docx", "resume.docx")):
            expected = (resumes / "general" / target).read_bytes()
            self.assertEqual((root / name).read_bytes(), expected)
            self.assertEqual((root / "public-resume" / name).read_bytes(), expected)
