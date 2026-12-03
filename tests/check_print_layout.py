"""Check pagination from independent Word and browser print renderers."""
import json
from pathlib import Path
import re
from subprocess import check_output
import sys

from pypdf import PdfReader


def normalized(text):
    return re.sub(r"\s+", " ", text).strip()


def resume_source():
    return json.loads(check_output(["node", "--input-type=module", "-e", """
        import { loadContent, publicContent, siteUrl } from './scripts/content.js';
        import { publicResume, resumeText } from './scripts/resumes.js';
        const data = publicContent(loadContent());
        data.profile.siteUrl = siteUrl(process.env.SITE_URL ?? data.profile.siteUrl);
        const resume = publicResume(data);
        console.log(JSON.stringify({ resume, text: resumeText(resume) }));
    """], text=True))


def check(pdf, metadata):
    reader = PdfReader(pdf)
    assert len(reader.pages) == 2, (pdf, "expected two pages", len(reader.pages))
    first, second = (
        normalized(page.extract_text()).removeprefix(f'{metadata["name"]} {metadata["headline"]} {number} / 2 ')
        for number, page in enumerate(reader.pages, 1)
    )
    assert first.startswith(metadata["name"]), (pdf, "unexpected print header", first[:100])
    assert second.casefold().startswith(metadata["pageBreakBefore"].casefold()), (pdf, "unexpected page break", second[:100])
    assert "education" in second.casefold() and "Raghu Engineering College" in second, (pdf, "missing ending")
    print(f"{pdf} has the expected two-page layout.")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    metadata = resume_source()["resume"]
    check(directory / "word" / "resume.pdf", metadata)
    check(directory / "html-print.pdf", metadata)
