"""Check pagination from independent Word and browser print renderers."""
from pathlib import Path
import re
import sys

from pypdf import PdfReader


def normalized(text):
    return re.sub(r"\s+", " ", text).strip()


def check(pdf):
    reader = PdfReader(pdf)
    assert len(reader.pages) == 1, (pdf, "expected one page", len(reader.pages))
    text = normalized(reader.pages[0].extract_text())
    assert text.startswith("Santosh Jammi"), (pdf, "unexpected print header", text[:100])
    assert "Raghu Engineering College" in text, (pdf, "missing education")
    print(f"{pdf} has the expected one-page layout.")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    check(directory / "word" / "resume.pdf")
    check(directory / "html-print.pdf")
