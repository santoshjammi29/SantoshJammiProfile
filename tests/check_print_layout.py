"""Check pagination from independent Word and browser print renderers."""
import json
from pathlib import Path
import re
import sys

from pypdf import PdfReader


def normalized(text):
    return re.sub(r"\s+", " ", text).strip()


def check(pdf, variant):
    metadata = json.loads(Path("dist/resume", variant, "resume.json").read_text(encoding="utf-8"))
    reader = PdfReader(pdf)
    assert len(reader.pages) == 2, (pdf, "expected two pages", len(reader.pages))
    first, second = (normalized(page.extract_text()) for page in reader.pages)
    assert first.startswith(metadata["name"]), (pdf, "unexpected print header", first[:100])
    assert second.startswith(metadata["pageBreakBefore"]), (pdf, "unexpected page break", second[:100])
    assert "Portfolio projects are personal implementations or labeled reference designs." in second, (pdf, "missing ending")
    print(f"{pdf.name} ({variant}) has the expected two-page layout.")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    word = sorted((directory / "word").glob("*/resume.pdf"))
    assert len(word) == 9, "All nine Word files must render"
    for file in word:
        check(file, file.parent.name)
    check(directory / "html-print.pdf", "ai-data-engineer")
