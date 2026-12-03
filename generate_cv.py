#!/usr/bin/env python3
"""Render the same validated public résumé projection to editable DOCX and PDF."""
from argparse import ArgumentParser
from io import BytesIO
import json
import os
from pathlib import Path
from textwrap import wrap
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

INK = "#172033"
ACCENT = "#383779"


def create_pdf(entry, path):
    styles = {
        "Name": ParagraphStyle("Name", fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=colors.HexColor(INK)),
        "Subtitle": ParagraphStyle("Subtitle", fontSize=12, leading=15, textColor=colors.HexColor(ACCENT), spaceAfter=6),
        "Heading": ParagraphStyle("Heading", fontName="Helvetica-Bold", fontSize=11, leading=15, spaceBefore=9,
                                  spaceAfter=4, keepWithNext=True, textColor=colors.HexColor(INK)),
        "Body": ParagraphStyle("Body", fontSize=10.5, leading=13, spaceAfter=4, textColor=colors.HexColor(INK)),
    }
    styles["Bullet"] = ParagraphStyle("Bullet", parent=styles["Body"], leftIndent=11, bulletIndent=0)
    story = [Paragraph(escape(entry["name"]), styles["Name"]), Paragraph(escape(entry["headline"]), styles["Subtitle"])]
    for url in entry["links"]:
        clean = escape(url, {'"': '&quot;'})
        story.append(Paragraph(f'<link href="{clean}">{clean}</link>', styles["Body"]))
    story.append(Spacer(1, 4))
    for title, entries in entry["sections"]:
        story.append(Paragraph(escape(title), styles["Heading"]))
        for item in entries:
            bullets = item.get("bullets", [])
            text = escape(item["text"])
            paragraph = Paragraph(f"<b>{text}</b>" if bullets else text, styles["Body"])
            paragraph.keepWithNext = bool(bullets)
            story.append(paragraph)
            for bullet in bullets:
                story.append(KeepTogether([Paragraph(escape(bullet), styles["Bullet"], bulletText="-")]))
    document = SimpleDocTemplate(str(path), pagesize=A4, title=f'{entry["name"]} - {entry["headline"]}',
                                 author=entry["name"], leftMargin=54, rightMargin=54, topMargin=50, bottomMargin=50,
                                 invariant=1)
    document.build(story)


def create_docx(entry, path):
    doc = Document()
    doc.core_properties.author = entry["name"]
    doc.core_properties.last_modified_by = entry["name"]
    doc.core_properties.title = f'{entry["name"]} - {entry["headline"]}'
    page = doc.sections[0]
    page.page_width = Inches(8.27)
    page.page_height = Inches(11.69)
    page.left_margin = page.right_margin = Inches(0.75)
    page.top_margin = page.bottom_margin = Inches(0.7)
    for name, size, color in (("Normal", 11, INK), ("List Bullet", 11, INK), ("Title", 22, INK),
                              ("Subtitle", 12, ACCENT), ("Heading 1", 12, INK)):
        style = doc.styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color[1:])
        style.paragraph_format.space_after = Pt(3)
        style.paragraph_format.keep_together = True
        style.paragraph_format.line_spacing = 1.08
    doc.styles["Heading 1"].paragraph_format.space_before = Pt(8)
    doc.styles["Heading 1"].paragraph_format.keep_with_next = True
    doc.add_paragraph(entry["name"], "Title")
    doc.add_paragraph(entry["headline"], "Subtitle")
    for url in entry["links"]:
        doc.add_paragraph(url)
    for title, entries in entry["sections"]:
        doc.add_heading(title, level=1)
        for item in entries:
            bullets = item.get("bullets", [])
            paragraph = doc.add_paragraph()
            paragraph.add_run(item["text"]).bold = bool(bullets)
            paragraph.paragraph_format.keep_with_next = bool(bullets)
            for bullet in bullets:
                doc.add_paragraph(bullet, "List Bullet")
    buffer = BytesIO()
    doc.save(buffer)
    with ZipFile(buffer) as original, ZipFile(path, "w", compression=ZIP_DEFLATED) as zipped:
        for name in sorted(original.namelist()):
            item = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
            zipped.writestr(item, original.read(name), compress_type=ZIP_DEFLATED)


def create_brand_assets(resume, output):
    name, identity, summary = (resume[key] for key in ("name", "headline", "summary"))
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
    draw.multiline_text((74, 412), "\n".join(wrap(summary, width=65)), font=font(27), fill="#c4cbe3", spacing=7)
    social.save(output / "social.png", optimize=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Directory used by the site builder")
    args = parser.parse_args()
    if not args.output:
        os.execvp("node", ["node", str(Path(__file__).with_name("build-public-resume.js"))])
    import sys
    resume = json.load(sys.stdin)
    create_brand_assets(resume, args.output)
    create_pdf(resume, args.output / "resume.pdf")
    create_docx(resume, args.output / "Santosh_Jammi_CV.docx")


if __name__ == "__main__":
    main()
