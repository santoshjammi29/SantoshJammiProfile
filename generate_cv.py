#!/usr/bin/env python3
"""Render the same validated public résumé projection to editable DOCX and PDF."""
from argparse import ArgumentParser
from io import BytesIO
import json
import os
from pathlib import Path
import re
from textwrap import wrap
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

INK = "#172033"
ACCENT = "#383779"


def sections(entry):
    for title, values, *options in [("Professional summary", [entry["summary"]]), *entry["sections"]]:
        yield title, values, bool(options and options[0])


def create_pdf(entry, path):
    compact = entry["id"] != "general"
    styles = {
        "Name": ParagraphStyle("Name", fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=colors.HexColor(INK)),
        "Subtitle": ParagraphStyle("Subtitle", fontSize=12, leading=15, textColor=colors.HexColor(ACCENT), spaceAfter=6),
        "Heading": ParagraphStyle("Heading", fontName="Helvetica-Bold", fontSize=11, leading=15, spaceBefore=6 if compact else 11,
                                  spaceAfter=3 if compact else 4, keepWithNext=True, textColor=colors.HexColor(INK)),
        "Body": ParagraphStyle("Body", fontSize=10.5, leading=12.5 if compact else 14,
                               spaceAfter=3 if compact else 5, textColor=colors.HexColor(INK)),
    }
    styles["Bullet"] = ParagraphStyle("Bullet", parent=styles["Body"], leftIndent=11, bulletIndent=0)
    story = [Paragraph(escape(entry["name"]), styles["Name"]), Paragraph(escape(entry["headline"]), styles["Subtitle"])]
    for url in entry["links"]:
        clean = escape(url, {'"': '&quot;'})
        story.append(Paragraph(f'<link href="{clean}">{clean}</link>', styles["Body"]))
    story.append(Spacer(1, 4))
    for title, values, bullet in sections(entry):
        story.append(Paragraph(escape(title), styles["Heading"]))
        for value in values:
            paragraph = Paragraph(escape(value), styles["Bullet" if bullet else "Body"],
                                  bulletText="-" if bullet else None)
            story.append(KeepTogether([paragraph]) if bullet else paragraph)
    document = SimpleDocTemplate(str(path), pagesize=A4, title=f'{entry["name"]} - {entry["headline"]}',
                                 author=entry["name"], leftMargin=46 if compact else 54, rightMargin=46 if compact else 54,
                                 topMargin=40 if compact else 50, bottomMargin=40 if compact else 50,
                                 invariant=1)
    document.build(story)


def add_docx_link(paragraph, url):
    relationship = paragraph.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship)
    run = paragraph.add_run(url)
    run.underline = True
    hyperlink.append(run._element)
    paragraph._p.append(hyperlink)


def create_docx(entry, path):
    compact = entry["id"] != "general"
    doc = Document()
    doc.core_properties.author = entry["name"]
    doc.core_properties.last_modified_by = entry["name"]
    doc.core_properties.title = f'{entry["name"]} - {entry["headline"]}'
    page = doc.sections[0]
    page.page_width = Inches(8.27)
    page.page_height = Inches(11.69)
    page.left_margin = page.right_margin = Inches(0.64 if compact else 0.75)
    page.top_margin = page.bottom_margin = Inches(0.56 if compact else 0.7)
    for name, size, color in (("Normal", 11, INK), ("List Bullet", 11, INK), ("Title", 22, INK),
                              ("Subtitle", 12, ACCENT), ("Heading 1", 12, INK)):
        style = doc.styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color[1:])
        style.paragraph_format.space_after = Pt(3 if compact else 4)
        style.paragraph_format.keep_together = True
        style.paragraph_format.line_spacing = 1.06 if compact else 1.12
    doc.styles["Heading 1"].paragraph_format.space_before = Pt(8 if compact else 11)
    doc.styles["Heading 1"].paragraph_format.keep_with_next = True
    doc.add_paragraph(entry["name"], "Title")
    doc.add_paragraph(entry["headline"], "Subtitle")
    for url in entry["links"]:
        add_docx_link(doc.add_paragraph(), url)
    for title, values, bullet in sections(entry):
        doc.add_heading(title, level=1)
        for value in values:
            doc.add_paragraph(value, "List Bullet" if bullet else "Normal")
    buffer = BytesIO()
    doc.save(buffer)
    with ZipFile(buffer) as original, ZipFile(path, "w", compression=ZIP_DEFLATED) as zipped:
        for name in sorted(original.namelist()):
            item = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
            zipped.writestr(item, original.read(name), compress_type=ZIP_DEFLATED)


def create_brand_assets(profile, output):
    name, identity, summary = (profile[key] for key in ("name", "identity", "summary"))
    initials = "".join(word[0].upper() for word in name.split()[:2])
    font = ImageFont.load_default
    mark = Image.new("RGB", (64, 64), "#33298c")
    ImageDraw.Draw(mark).text((32, 32), initials, font=font(30), fill="white", anchor="mm")
    mark.save(output / "mark.png", optimize=True)

    social = Image.new("RGB", (1200, 630), "#12172d")
    draw = ImageDraw.Draw(social)
    draw.rounded_rectangle((70, 70, 149, 149), radius=16, fill="#392f9c")
    draw.text((109, 111), initials, font=font(34), fill="white", anchor="mm")
    draw.text((174, 89), name, font=font(40), fill="#eeeaff")
    title = "\n".join(wrap(identity, width=24))
    font_size = max(38, min(93, 240 // len(title.splitlines()))) if title else 38
    draw.multiline_text((70, 213), title, font=font(font_size), fill="#f6f6ff", spacing=3)
    draw.multiline_text((74, 475), "\n".join(wrap(summary, width=56)), font=font(33), fill="#c4cbe3", spacing=7)
    social.save(output / "social.png", optimize=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Directory used by the site builder")
    args = parser.parse_args()
    if not args.output:
        os.execvp("node", ["node", str(Path(__file__).with_name("build-public-resume.js"))])
    import sys
    data = json.load(sys.stdin)
    create_brand_assets(data["profile"], args.output.parent)
    for entry in data["variants"]:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", entry["id"]):
            raise ValueError("Invalid résumé variant")
        dest = args.output / entry["id"]
        dest.mkdir(parents=True, exist_ok=True)
        create_pdf(entry, dest / "resume.pdf")
        create_docx(entry, dest / "resume.docx")


if __name__ == "__main__":
    main()
