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
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table

INK = "#151515"
RULE = "#292929"



def sections(entry):
    for title, values, *options in [("Professional Summary", [entry["summary"]]), *entry["sections"]]:
        yield title, values, options[0] if options else None


def section_lines(values, kind):
    if kind == "groups":
        for group in values:
            yield group, "Group"
            for bullet in group["bullets"]:
                yield bullet, "Bullet"
            if "url" in group:
                yield group["url"], "Contact"
    else:
        for value in values:
            yield value, "Bullet" if kind == "bullets" else "Body"


def lead_phrase(title, value):
    first, separator, rest = value.partition(" — ")
    return (first, separator + rest) if title in {"Technical Skills", "Professional Experience"} and separator else ("", value)


def create_pdf(entry, path):
    ink = colors.HexColor(INK)
    rule = colors.HexColor(RULE)
    width = A4[0] - 80
    general = entry["id"] == "general"
    styles = {
        "Header": ParagraphStyle("Header", fontSize=12, leading=23, alignment=1, textColor=ink, spaceAfter=3),
        "HeaderLinks": ParagraphStyle("HeaderLinks", fontSize=8.7, leading=11, alignment=1, textColor=ink),
        "Contact": ParagraphStyle("Contact", fontSize=8.4, leading=10.5, textColor=ink, spaceAfter=3),
        "Heading": ParagraphStyle("Heading", fontName="Helvetica-Bold", fontSize=10.7, leading=13,
                                  spaceBefore=7, spaceAfter=1, keepWithNext=True, textColor=ink),
        "Body": ParagraphStyle("Body", fontSize=9.75 if general else 10.2, leading=11.6 if general else 12.25, spaceAfter=2.5, textColor=ink),
        "Group": ParagraphStyle("Group", fontName="Helvetica-Bold", fontSize=10, leading=12, textColor=ink),
        "Detail": ParagraphStyle("Detail", fontSize=8.7, leading=11.8, alignment=2, textColor=ink),
    }
    styles["Bullet"] = ParagraphStyle("Bullet", parent=styles["Body"], leftIndent=10, bulletIndent=0)

    def hyperlink(url):
        clean = escape(url, {'"': '&quot;'})
        return f'<link href="{clean}">{clean}</link>'

    title = f'<font size="20"><b>{escape(entry["name"])}</b></font>   <i>{escape(entry["headline"])}</i>'
    story = [Paragraph(title, styles["Header"])]
    contact = "   ".join(hyperlink(url) for url in entry["links"])
    story.append(Paragraph(contact + "   " + escape(entry["location"]), styles["HeaderLinks"]))
    story.append(Spacer(1, 5))
    for title, values, kind in sections(entry):
        if title == entry["pageBreakBefore"]:
            story.append(PageBreak())
        story.append(Paragraph(escape(title), styles["Heading"]))
        heading_rule = HRFlowable(width="100%", thickness=0.65, color=rule, spaceAfter=4)
        heading_rule.keepWithNext = True
        story.append(heading_rule)
        for value, row in section_lines(values, kind):
            if row == "Contact":
                story.append(Paragraph(hyperlink(value), styles[row]))
                continue
            if row == "Group":
                heading = Paragraph(escape(value["heading"]), styles[row])
                detail = Paragraph(escape(value.get("detail", "")), styles["Detail"])
                job = Table([[heading, detail]], colWidths=[width * .65, width * .35], hAlign="LEFT", style=[
                    ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ], spaceBefore=1)
                job.keepWithNext = True
                story.append(job)
                continue
            lead, rest = lead_phrase(title, value)
            text = (f"<b>{escape(lead)}</b>" if lead else "") + escape(rest)
            paragraph = Paragraph(text, styles[row], bulletText="-" if row == "Bullet" else None)
            story.append(KeepTogether([paragraph]) if row == "Bullet" else paragraph)
    document = SimpleDocTemplate(str(path), pagesize=A4, title=f'{entry["name"]} - {entry["headline"]}',
                                 author=entry["name"], leftMargin=34, rightMargin=34, topMargin=32,
                                 bottomMargin=32, invariant=1)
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
    body_size = 9.75 if entry["id"] == "general" else 10.2
    accent = INK
    doc = Document()
    doc.core_properties.author = entry["name"]
    doc.core_properties.last_modified_by = entry["name"]
    doc.core_properties.title = f'{entry["name"]} - {entry["headline"]}'
    page = doc.sections[0]
    page.page_width = Inches(8.27)
    page.page_height = Inches(11.69)
    page.left_margin = page.right_margin = Inches(0.56)
    page.top_margin = Inches(0.44)
    page.bottom_margin = Inches(0.44)
    styles = doc.styles
    for name in ("Contact Line",):
        styles.add_style(name, styles["Normal"].type).base_style = styles["Normal"]
    for name, size, color in (("Normal", body_size, INK), ("List Bullet", body_size, INK), ("Title", 20, INK),
                              ("Subtitle", 12, accent), ("Heading 1", 10.7, accent),
                              ("Heading 2", 10, INK), ("Contact Line", 8.7, accent)):
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color[1:])
        style.paragraph_format.space_before = Pt(0)
        style.paragraph_format.space_after = Pt(2)
        style.paragraph_format.keep_together = True
        style.paragraph_format.line_spacing = 1.04
    styles["Title"].font.bold = True
    styles["Subtitle"].font.bold = True
    styles["Subtitle"].paragraph_format.space_after = Pt(7)
    styles["Contact Line"].paragraph_format.space_after = Pt(0)
    styles["Heading 1"].paragraph_format.space_before = Pt(7)
    styles["Heading 1"].paragraph_format.keep_with_next = True
    styles["Heading 2"].paragraph_format.space_before = Pt(5)
    styles["Heading 2"].paragraph_format.keep_with_next = True
    styles["Heading 2"].font.bold = True
    title = doc.add_paragraph(style="Title")
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.add_run(entry["name"])
    target = title.add_run("   " + entry["headline"])
    target.font.size = Pt(12)
    target.bold = False
    target.italic = True
    contact = doc.add_paragraph(style="Contact Line")
    contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for url in entry["links"]:
        add_docx_link(contact, url)
        contact.add_run("   ")
    contact.add_run(entry["location"])
    for title, values, kind in sections(entry):
        heading = doc.add_heading(title, level=1)
        rule = OxmlElement("w:pBdr")
        bottom = OxmlElement("w:bottom")
        for field, value in (("val", "single"), ("sz", "5"), ("space", "1"), ("color", RULE[1:])):
            bottom.set(qn(f"w:{field}"), value)
        rule.append(bottom)
        heading._p.get_or_add_pPr().append(rule)
        if title == entry["pageBreakBefore"]:
            heading.paragraph_format.page_break_before = True
        for value, row in section_lines(values, kind):
            style = {"Body": "Normal", "Bullet": "List Bullet", "Group": "Heading 2", "Contact": "Contact Line"}[row]
            paragraph = doc.add_paragraph(style=style)
            if row == "Contact":
                add_docx_link(paragraph, value)
                continue
            if row == "Group":
                paragraph.add_run(value["heading"])
                if value.get("detail"):
                    paragraph.paragraph_format.tab_stops.add_tab_stop(Inches(7.08), WD_TAB_ALIGNMENT.RIGHT)
                    detail = paragraph.add_run("\t" + value["detail"])
                    detail.bold = False
                    detail.font.size = Pt(8.7)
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
