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
import reportlab
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table

INK = "#121212"
RULE = "#1B1B1B"
MARGIN = 34
CONTENT_WIDTH = A4[0] - 2 * MARGIN
GRID_COLUMNS = {"credentials": 3, "skills": 2}


def register_pdf_fonts():
    fonts = Path(reportlab.__file__).with_name("fonts")
    for name, file in (("ResumeSans", "Vera.ttf"), ("ResumeSans-Bold", "VeraBd.ttf"),
                       ("ResumeSans-Italic", "VeraIt.ttf"), ("ResumeSans-BoldItalic", "VeraBI.ttf")):
        pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
    pdfmetrics.registerFontFamily("ResumeSans", normal="ResumeSans", bold="ResumeSans-Bold",
                                  italic="ResumeSans-Italic", boldItalic="ResumeSans-BoldItalic")


def sections(entry):
    for title, values, *options in [("Professional Summary", entry["summaryBullets"], "bullets"), *entry["sections"]]:
        yield title, values, options[0] if options else None


def section_lines(values, kind):
    if kind == "groups":
        for group in values:
            yield group, "Group"
            for bullet in group["bullets"]:
                yield bullet, "Bullet"
            if "url" in group:
                yield group["url"], "Contact"
    elif kind in GRID_COLUMNS:
        yield values, kind
    elif kind == "prose":
        yield values, "Prose"
    elif kind == "inline":
        yield values, "Inline"
    else:
        for value in values:
            yield value, "Bullet" if kind == "bullets" else "Body"


def lead_phrase(title, value):
    if title == "Professional Experience":
        colon = value.find(": ")
        dash = value.find(" — ")
        if colon > 0 and (dash == -1 or colon < dash):
            return value[:colon], value[colon:]
        if dash > 0:
            return value[:dash], value[dash:]
    if title == "Technical Skills":
        first, separator, rest = value.partition(" — ")
        if separator:
            return first, separator + rest
    return "", value


def split_prose_item(value):
    first, separator, rest = value.partition(" — ")
    return (first, separator + rest) if separator else ("", value)


def split_inline_language(value):
    first, separator, rest = value.partition(" — ")
    return (first, separator, rest) if separator else (value, "", "")


def grid_rows(values, columns):
    for start in range(0, len(values), columns):
        row = values[start:start + columns]
        yield row + [""] * (columns - len(row))


def create_pdf(entry, path):
    ink = colors.HexColor(INK)
    rule = colors.HexColor(RULE)
    styles = {
        "Header": ParagraphStyle("Header", fontName="ResumeSans", fontSize=12, leading=22, alignment=1, textColor=ink),
        "HeaderLinks": ParagraphStyle("HeaderLinks", fontName="ResumeSans", fontSize=8.8, leading=12.5, alignment=1, textColor=ink),
        "Contact": ParagraphStyle("Contact", fontName="ResumeSans", fontSize=8.5, leading=10.5, textColor=ink, spaceAfter=3),
        "Heading": ParagraphStyle("Heading", fontName="ResumeSans-Bold", fontSize=9.8, leading=11.5,
                                  spaceBefore=6, spaceAfter=1, keepWithNext=True, textColor=ink),
        "Body": ParagraphStyle("Body", fontName="ResumeSans", fontSize=9.2, leading=11.1, spaceAfter=2, textColor=ink),
        "Prose": ParagraphStyle("Prose", fontName="ResumeSans", fontSize=9.2, leading=11.6, spaceAfter=3, textColor=ink),
        "Inline": ParagraphStyle("Inline", fontName="ResumeSans", fontSize=9.2, leading=11.4, spaceAfter=3, textColor=ink),
        "Group": ParagraphStyle("Group", fontName="ResumeSans-Bold", fontSize=9.4, leading=11.1, textColor=ink),
        "Employer": ParagraphStyle("Employer", fontName="ResumeSans-Bold", fontSize=9.5, leading=11.4,
                                   spaceBefore=2.5, keepWithNext=True, textColor=ink),
        "Detail": ParagraphStyle("Detail", fontName="ResumeSans", fontSize=8.3, leading=9.8, alignment=2, textColor=ink),
        "Grid": ParagraphStyle("Grid", fontName="ResumeSans", fontSize=8.9, leading=10.5, textColor=ink),
    }
    styles["Bullet"] = ParagraphStyle("Bullet", parent=styles["Body"], leftIndent=16, bulletIndent=6)
    styles["NestedBullet"] = ParagraphStyle("NestedBullet", parent=styles["Bullet"], leftIndent=25, bulletIndent=15)

    def hyperlink(url, label=None):
        clean = escape(url, {'"': '&quot;'})
        return f'<link href="{clean}">{escape(label or url)}</link>'

    def footer(canvas, document):
        canvas.setFont("ResumeSans", 8)
        canvas.setFillColor(colors.HexColor("#5C5C5C"))
        canvas.drawString(MARGIN, 21, entry["name"])
        canvas.drawCentredString(A4[0] / 2, 21, entry["headline"])
        canvas.drawRightString(A4[0] - MARGIN, 21, f"{document.page} / 2")

    def table(rows, widths, left=0, right=0, top=0, bottom=0):
        return Table(rows, colWidths=widths, hAlign="LEFT", style=[
            ("LEFTPADDING", (0, 0), (-1, -1), left), ("RIGHTPADDING", (0, 0), (-1, -1), right),
            ("TOPPADDING", (0, 0), (-1, -1), top), ("BOTTOMPADDING", (0, 0), (-1, -1), bottom),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ])

    title = f'<font size="20.5"><b>{escape(entry["name"])}</b></font>   <i>{escape(entry["headline"])}</i>'
    contact = "   ·   ".join([*(hyperlink(item["url"], item["label"]) for item in entry["contact"]),
                              escape(entry["location"])])
    story = [Paragraph(title, styles["Header"]), Paragraph(contact, styles["HeaderLinks"]), Spacer(1, 3)]
    for title, values, kind in sections(entry):
        if title == entry["pageBreakBefore"]:
            story.append(PageBreak())
        story.append(Paragraph(escape(title.upper()), styles["Heading"]))
        heading_rule = HRFlowable(width="100%", thickness=1.0, color=rule, spaceAfter=4)
        heading_rule.keepWithNext = True
        story.append(heading_rule)
        nested = False
        for value, row in section_lines(values, kind):
            if row in GRID_COLUMNS:
                columns = GRID_COLUMNS[row]
                cells = []
                for grid_row in grid_rows(value, columns):
                    cells.append([])
                    for cell in grid_row:
                        label, _, detail = cell.partition(" — ")
                        detail_style = "i" if row == "credentials" else "span"
                        markup = f"<b>{escape(label)}</b><br/><{detail_style}>{escape(detail)}</{detail_style}>"
                        cells[-1].append(Paragraph(markup if cell else "", styles["Grid"]))
                story.append(table(cells, [CONTENT_WIDTH / columns] * columns, right=12, bottom=5))
                continue
            if row == "Prose":
                fragments = []
                for item in value:
                    lead, rest = split_prose_item(item)
                    fragments.append((f"<b>{escape(lead)}</b>" if lead else "") + escape(rest))
                story.append(Paragraph(" ".join(fragments), styles["Prose"]))
                continue
            if row == "Inline":
                fragments = []
                for item in value:
                    lang, sep, detail = split_inline_language(item)
                    if sep:
                        fragments.append(f"<b>{escape(lang)}</b>{escape(sep)}<i>{escape(detail)}</i>")
                    else:
                        fragments.append(f"<b>{escape(lang)}</b>")
                story.append(Paragraph("   ·   ".join(fragments), styles["Inline"]))
                continue
            if row == "Contact":
                story.append(Paragraph(hyperlink(value), styles[row]))
                continue
            if row == "Group":
                nested = value.get("nested", False)
                if value.get("employer"):
                    story.append(Paragraph(escape(value["employer"]), styles["Employer"]))
                group_title = escape(value["heading"])
                if not nested:
                    role_title, divider, org = group_title.partition(", ")
                    if divider:
                        group_title = f"{role_title}{divider}<i>{org}</i>"
                heading = Paragraph(group_title, styles[row])
                detail = Paragraph("<br/>".join(map(escape, value.get("detail", "").splitlines())), styles["Detail"])
                indent = 9 if nested else 0
                job = table([[heading, detail]], [CONTENT_WIDTH * .74, CONTENT_WIDTH * .26], top=1.5, bottom=1)
                job.setStyle([("LEFTPADDING", (0, 0), (0, 0), indent)])
                job.keepWithNext = True
                story.append(job)
                continue
            lead, rest = lead_phrase(title, value)
            text = (f"<b>{escape(lead)}</b>" if lead else "") + escape(rest)
            style = styles["NestedBullet" if nested and row == "Bullet" else row]
            paragraph = Paragraph(text, style, bulletText="•" if row == "Bullet" else None)
            story.append(KeepTogether([paragraph]) if row == "Bullet" else paragraph)
    document = SimpleDocTemplate(str(path), pagesize=A4, title=f'{entry["name"]} - {entry["headline"]}',
                                 author=entry["name"], leftMargin=MARGIN - 6, rightMargin=MARGIN - 6,
                                 topMargin=24, bottomMargin=34, invariant=1)
    document.afterPage = lambda: footer(document.canv, document)
    document.build(story)


def add_docx_link(paragraph, url, label=None):
    relationship = paragraph.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship)
    run = paragraph.add_run(label or url)
    run.underline = True
    hyperlink.append(run._element)
    paragraph._p.append(hyperlink)


def create_docx(entry, path):
    body_size = 9.2
    doc = Document()
    doc.core_properties.author = entry["name"]
    doc.core_properties.last_modified_by = entry["name"]
    doc.core_properties.title = f'{entry["name"]} - {entry["headline"]}'
    page = doc.sections[0]
    page.page_width = Inches(8.27)
    page.page_height = Inches(11.69)
    page.left_margin = page.right_margin = Pt(MARGIN)
    page.top_margin = Pt(26)
    page.bottom_margin = Pt(34)
    page.footer_distance = Pt(17)
    styles = doc.styles
    for name in ("Contact Line", "Resume Grid", "Company Name"):
        styles.add_style(name, styles["Normal"].type).base_style = styles["Normal"]
    for name, size, color in (("Normal", body_size, INK), ("List Bullet", body_size, INK), ("Title", 20.5, INK),
                              ("Heading 1", 9.8, INK), ("Heading 2", 9.4, INK),
                              ("Contact Line", 8.8, INK), ("Resume Grid", 8.9, INK), ("Company Name", 9.5, INK)):
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color[1:])
        style.paragraph_format.space_before = Pt(0)
        style.paragraph_format.space_after = Pt(1.8)
        style.paragraph_format.keep_together = True
        style.paragraph_format.line_spacing = 1.03
    styles["Title"].font.bold = True
    title_format = styles["Title"].element.get_or_add_pPr()
    title_border = title_format.find(qn("w:pBdr"))
    if title_border is not None:
        title_format.remove(title_border)
    styles["Heading 1"].font.all_caps = True
    styles["Resume Grid"].paragraph_format.space_after = Pt(4)
    styles["Company Name"].font.bold = True
    styles["Company Name"].paragraph_format.keep_with_next = True
    styles["Contact Line"].paragraph_format.space_after = Pt(0)
    styles["Heading 1"].paragraph_format.space_before = Pt(6)
    styles["Heading 1"].paragraph_format.keep_with_next = True
    styles["Heading 2"].paragraph_format.space_before = Pt(1.5)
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
    for item in entry["contact"]:
        add_docx_link(contact, item["url"], item["label"])
        contact.add_run("   ·   ")
    contact.add_run(entry["location"])

    footer = page.footer.paragraphs[0]
    footer.style.paragraph_format.tab_stops.clear_all()
    footer.paragraph_format.tab_stops.add_tab_stop(Pt(CONTENT_WIDTH / 2), WD_TAB_ALIGNMENT.CENTER)
    footer.paragraph_format.tab_stops.add_tab_stop(Pt(CONTENT_WIDTH), WD_TAB_ALIGNMENT.RIGHT)
    footer.add_run(f'{entry["name"]}\t{entry["headline"]}\t')
    for field in ("PAGE", "NUMPAGES"):
        if field == "NUMPAGES":
            footer.add_run(" / ")
        item = OxmlElement("w:fldSimple")
        item.set(qn("w:instr"), field)
        footer._p.append(item)
    footer.style.font.size = Pt(8)
    footer.style.font.color.rgb = RGBColor.from_string("5C5C5C")

    for title, values, kind in sections(entry):
        heading = doc.add_heading(title, level=1)
        rule = OxmlElement("w:pBdr")
        bottom = OxmlElement("w:bottom")
        for field, value in (("val", "single"), ("sz", "8"), ("space", "1"), ("color", RULE[1:])):
            bottom.set(qn(f"w:{field}"), value)
        rule.append(bottom)
        heading._p.get_or_add_pPr().append(rule)
        if title == entry["pageBreakBefore"]:
            heading.paragraph_format.page_break_before = True
        nested = False
        for value, row in section_lines(values, kind):
            if row in GRID_COLUMNS:
                columns = GRID_COLUMNS[row]
                grid = doc.add_table(rows=0, cols=columns)
                grid.autofit = False
                for column in grid.columns:
                    column.width = Pt(CONTENT_WIDTH / columns)
                for grid_row in grid_rows(value, columns):
                    word_row = grid.add_row()
                    word_row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
                    for cell, content in zip(word_row.cells, grid_row):
                        if not content:
                            continue
                        label, _, detail = content.partition(" — ")
                        paragraph = cell.paragraphs[0]
                        paragraph.style = "Resume Grid"
                        paragraph.add_run(label).bold = True
                        paragraph.add_run().add_break()
                        paragraph.add_run(detail).italic = row == "credentials"
                continue
            if row == "Prose":
                paragraph = doc.add_paragraph(style="Normal")
                for index, item in enumerate(value):
                    if index:
                        paragraph.add_run(" ")
                    lead, rest = split_prose_item(item)
                    if lead:
                        paragraph.add_run(lead).bold = True
                    paragraph.add_run(rest)
                continue
            if row == "Inline":
                paragraph = doc.add_paragraph(style="Normal")
                for index, item in enumerate(value):
                    if index:
                        paragraph.add_run("   ·   ")
                    lang, sep, detail = split_inline_language(item)
                    paragraph.add_run(lang).bold = True
                    if sep:
                        paragraph.add_run(sep)
                        paragraph.add_run(detail).italic = True
                continue
            if row == "Group":
                nested = value.get("nested", False)
                if value.get("employer"):
                    doc.add_paragraph(value["employer"], style="Company Name")
                paragraph = doc.add_paragraph(style="Heading 2")
                if nested:
                    paragraph.paragraph_format.left_indent = Pt(9)
                text = value["heading"]
                if not nested:
                    role_title, divider, org = text.partition(", ")
                    if divider:
                        paragraph.add_run(role_title + divider)
                        company = paragraph.add_run(org)
                        company.italic = True
                        company.bold = False
                    else:
                        paragraph.add_run(text)
                else:
                    paragraph.add_run(text)
                if value.get("detail"):
                    paragraph.paragraph_format.tab_stops.add_tab_stop(Pt(CONTENT_WIDTH), WD_TAB_ALIGNMENT.RIGHT)
                    for index, line in enumerate(value["detail"].splitlines()):
                        if index:
                            paragraph.add_run().add_break()
                        detail = paragraph.add_run("\t" + line)
                        detail.bold = False
                        detail.font.size = Pt(8.3)
                continue
            style = {"Body": "Normal", "Bullet": "List Bullet", "Contact": "Contact Line"}[row]
            paragraph = doc.add_paragraph(style=style)
            if row == "Contact":
                add_docx_link(paragraph, value)
                continue
            if nested and row == "Bullet":
                paragraph.paragraph_format.left_indent = Pt(29)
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
    register_pdf_fonts()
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
