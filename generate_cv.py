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
from reportlab.platypus import HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer

INK = "#17283D"
RULE = "#D8E0E8"
ACCENTS = {
    "indigo": "#244C79",
    "teal": "#096759",
    "orange": "#874006",
    "purple": "#65428E",
    "blue": "#215C9B",
}


def sections(entry):
    for title, values, *options in [("Professional Summary", [entry["summary"]]), *entry["sections"]]:
        yield title, values, options[0] if options else None


def section_lines(values, kind):
    if kind == "groups":
        for group in values:
            yield group["heading"], "Group"
            for bullet in group["bullets"]:
                yield bullet, "Bullet"
            if "url" in group:
                yield group["url"], "Contact"
    else:
        for value in values:
            yield value, "Bullet" if kind == "bullets" else "Body"


def lead_phrase(title, value):
    first, separator, rest = value.partition(" — ")
    return (first, separator + rest) if title == "Technical Skills" and separator else ("", value)


def create_pdf(entry, path):
    general = entry["id"] == "general"
    accent = colors.HexColor(ACCENTS[entry["accent"]])
    ink = colors.HexColor(INK)
    styles = {
        "Name": ParagraphStyle("Name", fontName="Helvetica-Bold", fontSize=29, leading=33, textColor=ink),
        "Subtitle": ParagraphStyle("Subtitle", fontName="Helvetica-Bold", fontSize=14, leading=17, textColor=accent, spaceAfter=7),
        "Contact": ParagraphStyle("Contact", fontSize=9, leading=11, textColor=accent, spaceAfter=0),
        "Heading": ParagraphStyle("Heading", fontName="Helvetica-Bold", fontSize=11.5 if general else 12, leading=15, spaceBefore=9 if general else 11,
                                  spaceAfter=4, keepWithNext=True, textColor=accent),
        "Body": ParagraphStyle("Body", fontSize=10.5 if general else 11, leading=13.1 if general else 14.4, spaceAfter=4, textColor=ink),
        "Group": ParagraphStyle("Group", fontName="Helvetica-Bold", fontSize=10.8, leading=14,
                                  spaceBefore=5, spaceAfter=4, keepWithNext=True, textColor=ink),
    }
    styles["Bullet"] = ParagraphStyle("Bullet", parent=styles["Body"], leftIndent=12, bulletIndent=1)
    story = [
        Paragraph(escape(entry["name"]), styles["Name"]),
        Paragraph(escape(entry["headline"]), styles["Subtitle"]),
    ]
    for url in entry["links"]:
        clean = escape(url, {'"': '&quot;'})
        story.append(Paragraph(f'<link href="{clean}">{clean}</link>', styles["Contact"]))
    story.extend([Spacer(1, 9), HRFlowable(width="100%", thickness=0.6, color=colors.HexColor(RULE))])
    for title, values, kind in sections(entry):
        if title == entry["pageBreakBefore"]:
            story.append(PageBreak())
        story.append(Paragraph(escape(title), styles["Heading"]))
        for value, row in section_lines(values, kind):
            if row == "Contact":
                clean = escape(value, {'"': '&quot;'})
                story.append(Paragraph(f'<link href="{clean}">{clean}</link>', styles[row]))
                continue
            lead, rest = lead_phrase(title, value)
            text = (f"<b>{escape(lead)}</b>" if lead else "") + escape(rest)
            paragraph = Paragraph(text, styles[row], bulletText="-" if row == "Bullet" else None)
            story.append(KeepTogether([paragraph]) if row == "Bullet" else paragraph)
    document = SimpleDocTemplate(str(path), pagesize=A4, title=f'{entry["name"]} - {entry["headline"]}',
                                 author=entry["name"], leftMargin=47, rightMargin=47,
                                 topMargin=43, bottomMargin=40, invariant=1)

    def frame(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(accent)
        canvas.rect(doc.leftMargin, A4[1] - 34, 46, 3, stroke=0, fill=1)
        canvas.setStrokeColor(colors.HexColor(RULE))
        canvas.line(doc.leftMargin, 29, A4[0] - doc.rightMargin, 29)
        canvas.restoreState()

    document.build(story, onFirstPage=frame, onLaterPages=frame)

def add_docx_link(paragraph, url):
    relationship = paragraph.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship)
    run = paragraph.add_run(url)
    run.underline = True
    hyperlink.append(run._element)
    paragraph._p.append(hyperlink)


def create_docx(entry, path):
    body_size = 10.5 if entry["id"] == "general" else 11
    accent = ACCENTS[entry["accent"]]
    doc = Document()
    doc.core_properties.author = entry["name"]
    doc.core_properties.last_modified_by = entry["name"]
    doc.core_properties.title = f'{entry["name"]} - {entry["headline"]}'
    page = doc.sections[0]
    page.page_width = Inches(8.27)
    page.page_height = Inches(11.69)
    page.left_margin = page.right_margin = Inches(0.65)
    page.top_margin = Inches(0.6)
    page.bottom_margin = Inches(0.54)
    styles = doc.styles
    for name in ("Contact Line",):
        styles.add_style(name, styles["Normal"].type).base_style = styles["Normal"]
    for name, size, color in (("Normal", body_size, INK), ("List Bullet", body_size, INK), ("Title", 29, INK),
                              ("Subtitle", 14, accent), ("Heading 1", 11.5, accent),
                              ("Heading 2", 10.8, INK), ("Contact Line", 9, accent)):
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color[1:])
        style.paragraph_format.space_before = Pt(0)
        style.paragraph_format.space_after = Pt(3)
        style.paragraph_format.keep_together = True
        style.paragraph_format.line_spacing = 1.07
    styles["Title"].font.bold = True
    styles["Subtitle"].font.bold = True
    styles["Subtitle"].paragraph_format.space_after = Pt(7)
    styles["Contact Line"].paragraph_format.space_after = Pt(0)
    styles["Heading 1"].paragraph_format.space_before = Pt(9)
    styles["Heading 1"].paragraph_format.keep_with_next = True
    styles["Heading 2"].paragraph_format.space_before = Pt(5)
    styles["Heading 2"].paragraph_format.keep_with_next = True
    styles["Heading 2"].font.bold = True
    doc.add_paragraph(entry["name"], "Title")
    doc.add_paragraph(entry["headline"], "Subtitle")
    for url in entry["links"]:
        contact = doc.add_paragraph(style="Contact Line")
        add_docx_link(contact, url)
    rule = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    for field, value in (("val", "single"), ("sz", "6"), ("space", "7"), ("color", RULE[1:])):
        bottom.set(qn(f"w:{field}"), value)
    rule.append(bottom)
    contact._p.get_or_add_pPr().append(rule)
    contact.paragraph_format.space_after = Pt(9)
    for title, values, kind in sections(entry):
        heading = doc.add_heading(title, level=1)
        if title == entry["pageBreakBefore"]:
            heading.paragraph_format.page_break_before = True
        for value, row in section_lines(values, kind):
            style = {"Body": "Normal", "Bullet": "List Bullet", "Group": "Heading 2", "Contact": "Contact Line"}[row]
            paragraph = doc.add_paragraph(style=style)
            if row == "Contact":
                add_docx_link(paragraph, value)
                continue
            lead, rest = lead_phrase(title, value)
            if lead:
                paragraph.add_run(lead).bold = True
            paragraph.add_run(rest)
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
    mark = Image.new("RGB", (64, 64), "#234568")
    ImageDraw.Draw(mark).text((32, 32), initials, font=font(30), fill="white", anchor="mm")
    mark.save(output / "mark.png", optimize=True)

    social = Image.new("RGB", (1200, 630), "#102236")
    draw = ImageDraw.Draw(social)
    draw.rounded_rectangle((70, 70, 149, 149), radius=16, fill="#234568")
    draw.text((109, 111), initials, font=font(34), fill="white", anchor="mm")
    draw.text((174, 89), name, font=font(40), fill="#dcedff")
    title = "\n".join(wrap(identity, width=24))
    font_size = max(38, min(93, 240 // len(title.splitlines()))) if title else 38
    draw.multiline_text((70, 213), title, font=font(font_size), fill="#f6f6ff", spacing=3)
    draw.multiline_text((74, 475), "\n".join(wrap(summary, width=56)), font=font(33), fill="#c6d6e6", spacing=7)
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
