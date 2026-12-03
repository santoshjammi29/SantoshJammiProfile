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
    first, second = (
        normalized(page.extract_text()).removeprefix(f'{metadata["name"]} {metadata["headline"]} {number} / 2 ')
        for number, page in enumerate(reader.pages, 1)
    )
    assert first.startswith(metadata["name"]), (pdf, "unexpected print header", first[:100])
    assert second.casefold().startswith(metadata["pageBreakBefore"].casefold()), (pdf, "unexpected page break", second[:100])
    assert "education" in second.casefold() and "Raghu Engineering College" in second, (pdf, "missing ending")
    print(f"{pdf.name} ({variant}) has the expected two-page layout.")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    word = sorted((directory / "word").glob("*/resume.pdf"))
    assert len(word) == 9, "All nine Word files must render"
    for file in word:
        check(file, file.parent.name)
    check(directory / "html-print.pdf", "ai-data-engineer")
