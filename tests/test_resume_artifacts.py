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
        root = Path("dist")
        expected = compact((root / "resume.txt").read_text())
        forbidden = re.compile(r"[\w.%+-]+@[\w.-]+\.[a-z]{2,}|\+91[ ()\d-]{8,}", re.I)
        history = json.loads(Path("content/history.json").read_text())
        public_resume = json.loads(Path("content/resume.json").read_text())
        private_facts = [row["organization"] for row in history["experience"] + history["education"]
                         if not row["public"] or row["verification"] == "unverified"]
        private_facts += [row["name"] for row in history["certifications"]
                          if row["id"] not in public_resume["certifications"]]

        pdf = PdfReader(root / "resume.pdf")
        self.assertEqual(len(pdf.pages), 1)
        pdf_text = compact(re.sub(r"^-[ \t]*", "", pdf.pages[0].extract_text(), flags=re.M))
        docx = Document(root / "Santosh_Jammi_CV.docx")
        docx_text = compact(" ".join(para.text for para in docx.paragraphs))
        html = ResumeParser()
        html.feed((root / "index.html").read_text())
        self.assertEqual(pdf_text, expected)
        self.assertEqual(docx_text, expected)
        self.assertEqual(compact(" ".join(html.parts)), expected)
        self.assertIsNone(forbidden.search(expected))
        self.assertIn("Senior Data Engineer — Tata Consultancy Services", expected)
        self.assertIn("Microsoft certifications (self-reported)", expected)
        for fact in private_facts:
            self.assertNotIn(fact, expected)
        for path in ("resume", "resume/general", "public-resume"):
            for alias, name in (("resume.pdf", "resume.pdf"), ("resume.docx", "Santosh_Jammi_CV.docx"),
                                ("resume.txt", "resume.txt")):
                self.assertEqual((root / path / alias).read_bytes(), (root / name).read_bytes())
        self.assertEqual((root / "public-resume/Santosh_Jammi_CV.docx").read_bytes(),
                         (root / "Santosh_Jammi_CV.docx").read_bytes())
