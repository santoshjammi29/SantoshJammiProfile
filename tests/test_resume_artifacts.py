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
                pdf_text = compact(" ".join(re.sub(r"^-[ \t]*", "", page.extract_text(), flags=re.M)
                                            for page in pdf.pages))
                docx = Document(directory / "resume.docx")
                docx_text = compact(" ".join(para.text for para in docx.paragraphs))
                html = ResumeParser()
                html.feed((directory / "index.html").read_text())
                html_text = compact(" ".join(html.parts))
                self.assertEqual(pdf_text, expected)
                self.assertEqual(docx_text, expected)
                self.assertEqual(html_text, expected)
                self.assertIsNone(forbidden.search(expected))
                self.assertIn("Lead Data Engineer — Tata Consultancy Services", expected)
                self.assertIn("Microsoft certifications reported in source résumé", expected)
                for fact in private_facts:
                    self.assertNotIn(fact, expected)
        root = resumes.parent
        for name, target in (("resume.pdf", "resume.pdf"), ("Santosh_Jammi_CV.docx", "resume.docx")):
            expected = (resumes / "general" / target).read_bytes()
            self.assertEqual((root / name).read_bytes(), expected)
            self.assertEqual((root / "public-resume" / name).read_bytes(), expected)
