import json, runpy
from html import escape
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

def read(f): return Path(f).read_text(encoding='utf-8')
def load(f): return json.loads(read(f))
p=load('content/profile.json')
cases=load('content/cases.json')
scenarios=[r.split('|') for r in read('content/incidents.txt').splitlines()]
results=runpy.run_path('labs/run.py')['results']()
assert results==load('labs/results.json')
assert len(cases)==8 and len(scenarios)==30 and len(p['roles'])==9
focuses=load('content/focus.json')
data=dict(focus=focuses,profile=p,cases=cases,incidents=scenarios,results=results,code=read('labs/run.py'),trials=read("labs/spark_trials.py"))
svg="""<svg role="img" aria-label="Banking data flows from raw payments through validated records into published reports" viewBox="0 0 500 360">
<defs><pattern id="dot" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--muted-foreground)" opacity=".22"/></pattern>
<linearGradient id="surface" x2="1" y2=".45"><stop stop-color="#172554"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs>
<rect width="500" height="360" rx="12" fill="url(#dot)"/>"""
for i,(label,col) in enumerate([('BRONZE · RAW PAYMENTS','#60a5fa'),('SILVER · VALIDATED','#38bdf8'),('GOLD · REPORTS','#34d399')]):
    y=258-i*82
    svg+=f"""<g transform="translate(185 {y})">
    <path d="M-136 0L0 68 136 0V14L0 82 -136 14Z" fill="#0f172a" stroke="{col}" stroke-opacity=".85"/>
    <path d="M-136 0L0 -68 136 0 0 68Z" fill="url(#surface)" stroke="{col}" stroke-width="1.75"/>
    <g transform="matrix(1 .5 -1 .5 0 -47)" stroke="{col}" fill="none">"""
    for n in range(0,95,19):
        svg+=f'<path opacity=".42" d="M0 {n}h94 M{n} 0v94"/>'
    if i==2:
        for j,h in enumerate([16,29,46,64]):
            svg+=f'<path fill="{col}" d="M{16+j*18} 80v-{h}h10v{h}Z"/>'
    svg+=f'</g><path d="M110 -14h38l14 -14h140" stroke="var(--border-strong)" fill="none"/><circle cx="110" cy="-14" r="4" fill="{col}"/><text x="166" y="-34" fill="var(--foreground)" font-family="ui-monospace,monospace" font-size="11.5" font-weight="600">{label}</text></g>'
svg+='</svg>'
html=read('src/page.html').replace('<div class="role" id="brief"></div>','<div class="role" id="brief"></div>'+read('src/matcher.html')).replace('CSS_HERE',read('src/style.css')).replace('SVG_HERE',svg).replace('DATA_HERE',json.dumps(data).replace('</','<\\/')).replace('JS_HERE',read('src/site.js'))
Path('index.html').write_text(html,encoding='utf-8')
Path('resume').mkdir(exist_ok=True)
INK = HexColor('#0f172a')
BODY = HexColor('#1e293b')
MUTED = HexColor('#475569')
TEAL = HexColor('#0f766e')
CARD_BG = HexColor('#f8fafc')
CALLOUT_BG = HexColor('#f0fdfa')
BORDER = HexColor('#cbd5e1')
CARD_BORDER = HexColor('#e2e8f0')

PAGE_W, PAGE_H = A4
MARGIN_X = 34
USABLE_W = PAGE_W - 2 * MARGIN_X

S_TITLE = ParagraphStyle('title', fontName='Helvetica', fontSize=11, leading=24, alignment=TA_CENTER, textColor=INK)
S_CONTACT = ParagraphStyle('contact', fontName='Helvetica', fontSize=7.7, leading=10.5, alignment=TA_CENTER, textColor=MUTED)
S_SEC = ParagraphStyle('sec', fontName='Helvetica-Bold', fontSize=9.2, leading=11.5, textColor=INK)
S_ROLE = ParagraphStyle('role', fontName='Helvetica-Bold', fontSize=9.2, leading=11.8, textColor=INK)
S_SUBROLE = ParagraphStyle('subrole', fontName='Helvetica-Bold', fontSize=8.6, leading=11.2, textColor=INK)
S_DATE = ParagraphStyle('date', fontName='Helvetica', fontSize=8.0, leading=10.4, alignment=TA_RIGHT, textColor=MUTED)
S_BULLET = ParagraphStyle('bullet', fontName='Helvetica', fontSize=8.1, leading=10.8, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=1.8)
S_SUBBULLET = ParagraphStyle('subbullet', fontName='Helvetica', fontSize=7.9, leading=10.5, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=1.4)
S_CARD_TITLE = ParagraphStyle('ctitle', fontName='Helvetica-Bold', fontSize=8.0, leading=10.2, textColor=INK, spaceAfter=1.8)
S_CARD_BODY = ParagraphStyle('cbody', fontName='Helvetica', fontSize=7.3, leading=9.7, textColor=BODY)
S_METRIC_VAL = ParagraphStyle('mval', fontName='Helvetica-Bold', fontSize=11.0, leading=12.8, alignment=TA_CENTER, textColor=TEAL)
S_METRIC_LBL = ParagraphStyle('mlbl', fontName='Helvetica', fontSize=6.6, leading=8.0, alignment=TA_CENTER, textColor=MUTED)
S_CERT_TITLE = ParagraphStyle('certt', fontName='Helvetica-Bold', fontSize=7.9, leading=10.0, textColor=INK)
S_CERT_CODE = ParagraphStyle('certc', fontName='Helvetica-BoldOblique', fontSize=7.5, leading=9.5, textColor=TEAL)

def section_bar(title):
    t = Table(
        [[Paragraph(escape(title.upper()), S_SEC), ''], ['', '']],
        colWidths=[72, USABLE_W - 72],
        rowHeights=[14, 2],
    )
    t.setStyle(TableStyle([
        ('SPAN', (0, 0), (1, 0)),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('VALIGN', (0, 0), (-1, 0), 'BOTTOM'),
        ('LINEBELOW', (0, 1), (0, 1), 1.8, TEAL),
        ('LINEBELOW', (1, 1), (1, 1), 0.75, INK),
    ]))
    return t

def role_header_row(left_markup, dates, location, style=S_ROLE, width=USABLE_W):
    right_markup = f'<b>{escape(dates)}</b><br/>{escape(location)}' if location else f'<b>{escape(dates)}</b>'
    t = Table([[Paragraph(left_markup, style), Paragraph(right_markup, S_DATE)]], colWidths=[width - 108, 108])
    t.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 1),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 1.5),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    return t

def make_canvas_cls(footer_left, footer_mid):
    class NumberedCanvas(Canvas):
        def __init__(self, *args, **kwargs):
            kwargs['invariant'] = 1
            super().__init__(*args, **kwargs)
            self._saved_page_states = []

        def showPage(self):
            self._saved_page_states.append(dict(self.__dict__))
            self._startPage()

        def save(self):
            num_pages = len(self._saved_page_states)
            for state in self._saved_page_states:
                self.__dict__.update(state)
                self._draw_footer(num_pages)
                super().showPage()
            super().save()

        def _draw_footer(self, page_count):
            self.saveState()
            self.setStrokeColor(BORDER)
            self.setLineWidth(0.6)
            self.line(MARGIN_X, 26, PAGE_W - MARGIN_X, 26)
            self.setFont('Helvetica', 7.8)
            self.setFillColor(MUTED)
            self.drawString(MARGIN_X, 15, footer_left)
            self.drawCentredString(PAGE_W / 2, 15, footer_mid)
            self.drawRightString(PAGE_W - MARGIN_X, 15, f'{self._pageNumber} / {page_count}')
            self.restoreState()
    return NumberedCanvas

for idx, (slug, title, focus, i) in enumerate(p['roles']):
    pdf_path = f'resume/{slug}.pdf'
    role_subtitle = title if idx > 1 else p['identity']
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        leftMargin=MARGIN_X,
        rightMargin=MARGIN_X,
        topMargin=24,
        bottomMargin=34,
        title=f"{p['name']} | {title}",
        author=p['name'],
    )
    story = []
    # Header
    story.append(Paragraph(
        f'<font name="Helvetica-Bold" size="20" color="#0f172a">{escape(p["name"])}</font>'
        f'&nbsp;&nbsp;&nbsp;'
        f'<font name="Helvetica-Oblique" size="12" color="#0f766e">{escape(role_subtitle)}</font>',
        S_TITLE,
    ))
    story.append(Spacer(1, 2))
    contact_html = (
        f'<a href="{escape(p["linkedin"])}" color="#0f766e">linkedin.com/in/santoshjammi29</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["github"])}" color="#0f766e">github.com/santoshjammi29</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["pagesUrl"])}" color="#0f766e">Live Portfolio</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["writing"])}" color="#0f766e">moderndataengineer.uk</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<font color="#1e293b">{escape(p["location"])}</font>'
    )
    story.append(Paragraph(contact_html, S_CONTACT))
    story.append(Spacer(1, 5))

    # Executive Impact Strip
    if p.get('keyMetrics'):
        m_items = p['keyMetrics']
        m_col_w = USABLE_W / float(len(m_items))
        m_row = [
            [Paragraph(escape(val), S_METRIC_VAL), Paragraph(escape(lbl.upper()), S_METRIC_LBL)]
            for val, lbl in m_items
        ]
        m_tbl = Table([m_row], colWidths=[m_col_w] * len(m_items))
        m_tbl.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), CARD_BG),
            ('BOX', (0, 0), (-1, -1), 0.5, CARD_BORDER),
            ('INNERGRID', (0, 0), (-1, -1), 0.4, CARD_BORDER),
            ('LINEABOVE', (0, 0), (-1, 0), 1.6, TEAL),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (-1, -1), 2),
            ('RIGHTPADDING', (0, 0), (-1, -1), 2),
        ]))
        story.append(m_tbl)
        story.append(Spacer(1, 5))

    # Professional Summary
    story.append(section_bar('Professional Summary'))
    story.append(Spacer(1, 3))
    summary_lines = list(p['summaryBullets'])
    if idx > 1:
        summary_lines[0] = f'<b>Target Role Alignment ({escape(title)}):</b> {escape(focus)} ({escape(focuses[idx][0])}).'
    else:
        summary_lines[0] = escape(summary_lines[0])
    for s_idx, line_txt in enumerate(summary_lines):
        txt = line_txt if s_idx == 0 else escape(line_txt)
        story.append(Paragraph(f'<font color="#0f766e">•</font>&nbsp;{txt}', S_BULLET))

    # Professional Experience
    story.append(Spacer(1, 3))
    story.append(section_bar('Professional Experience'))
    story.append(Spacer(1, 3))
    for exp_idx, job in enumerate(p['experience']):
        if 'subroles' not in job:
            left = f'<b>{escape(job["role"])}</b>, <i>{escape(job["org"])}</i>'
            story.append(role_header_row(left, job['dates'], job['location']))
            bullets = list(job['bullets'])
            if exp_idx == 0 and idx > 0:
                bullets.append(['Role Highlight', focuses[idx][1]])
            for lead, detail in bullets:
                story.append(Paragraph(
                    f'<font color="#0f766e">•</font>&nbsp;<b>{escape(lead)}:</b> {escape(detail)}',
                    S_BULLET,
                ))
            story.append(Spacer(1, 3))
        else:
            story.append(Paragraph(f'<b>{escape(job["org"])}</b>', S_ROLE))
            story.append(Spacer(1, 1.5))
            sub_flows = []
            inner_w = USABLE_W - 12
            for sr in job['subroles']:
                sub_flows.append(role_header_row(escape(sr['role']), sr['dates'], sr['location'], style=S_SUBROLE, width=inner_w))
                for lead, detail in sr['bullets']:
                    sub_flows.append(Paragraph(
                        f'<font color="#0f766e">•</font>&nbsp;<b>{escape(lead)}:</b> {escape(detail)}',
                        S_SUBBULLET,
                    ))
                sub_flows.append(Spacer(1, 1.5))
            bar_tbl = Table([[sub_flows]], colWidths=[USABLE_W])
            bar_tbl.setStyle(TableStyle([
                ('LINEBEFORE', (0, 0), (0, 0), 1.8, TEAL),
                ('LEFTPADDING', (0, 0), (0, 0), 10),
                ('RIGHTPADDING', (0, 0), (0, 0), 0),
                ('TOPPADDING', (0, 0), (0, 0), 0),
                ('BOTTOMPADDING', (0, 0), (0, 0), 0),
            ]))
            story.append(bar_tbl)

    # Certifications (3x2 grid on Page 1)
    story.append(Spacer(1, 3))
    story.append(section_bar('Certifications'))
    story.append(Spacer(1, 4))
    cert_cells = []
    for cert_name, cert_code in p['certifications']:
        cert_cells.append([
            Paragraph(escape(cert_name), S_CERT_TITLE),
            Paragraph(escape(cert_code), S_CERT_CODE),
        ])
    cert_rows = [cert_cells[0:3], cert_cells[3:6]]
    col_w3 = (USABLE_W - 12) / 3.0
    cert_grid_rows = []
    for row in cert_rows:
        styled_row = []
        for cell_content in row:
            card = Table([[cell_content]], colWidths=[col_w3], rowHeights=[38])
            card.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, 0), CARD_BG),
                ('BOX', (0, 0), (0, 0), 0.5, CARD_BORDER),
                ('LINEBEFORE', (0, 0), (0, 0), 2.0, TEAL),
                ('VALIGN', (0, 0), (0, 0), 'MIDDLE'),
                ('LEFTPADDING', (0, 0), (0, 0), 7),
                ('RIGHTPADDING', (0, 0), (0, 0), 5),
                ('TOPPADDING', (0, 0), (0, 0), 4),
                ('BOTTOMPADDING', (0, 0), (0, 0), 4),
            ]))
            styled_row.append(card)
        cert_grid_rows.append(styled_row)
    cert_tbl = Table(cert_grid_rows, colWidths=[col_w3 + 4, col_w3 + 4, col_w3 + 4])
    cert_tbl.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(cert_tbl)

    # Page 2
    story.append(PageBreak())

    # Technical Competencies (2x3 pillar grid — 72 skills across DE, Spark, Azure, DataOps, SQL & AI/FDE)
    story.append(section_bar('Technical Skills & Architecture Matrix (72 Core Capabilities)'))
    story.append(Spacer(1, 5))
    col_w2 = (USABLE_W - 8) / 2.0
    skill_cards = []
    for pillar in p['skills']:
        items_str = ' · '.join(pillar['items'])
        card = Table(
            [[[Paragraph(escape(pillar['title']), S_CARD_TITLE), Paragraph(escape(items_str), S_CARD_BODY)]]],
            colWidths=[col_w2],
            rowHeights=[76],
        )
        card.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, 0), CARD_BG),
            ('BOX', (0, 0), (0, 0), 0.5, CARD_BORDER),
            ('LINEABOVE', (0, 0), (0, 0), 1.8, TEAL),
            ('VALIGN', (0, 0), (0, 0), 'TOP'),
            ('LEFTPADDING', (0, 0), (0, 0), 8),
            ('RIGHTPADDING', (0, 0), (0, 0), 8),
            ('TOPPADDING', (0, 0), (0, 0), 6),
            ('BOTTOMPADDING', (0, 0), (0, 0), 5),
        ]))
        skill_cards.append(card)
    skill_grid = Table(
        [[skill_cards[r], skill_cards[r + 1]] for r in range(0, len(skill_cards), 2)],
        colWidths=[col_w2 + 4, col_w2 + 4],
    )
    skill_grid.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(skill_grid)

    # Deep Technical Coverage (DE · SQL · AI & FDE)
    if p.get('corePillarsSummary'):
        story.append(Spacer(1, 4))
        story.append(section_bar('Comprehensive Domain Coverage (Data Engineering · SQL · AI & FDE)'))
        story.append(Spacer(1, 5))
        col_w3d = (USABLE_W - 12) / 3.0
        deep_cards = []
        for d_title, d_body in p['corePillarsSummary']:
            dc = Table(
                [[[Paragraph(escape(d_title), S_CARD_TITLE), Paragraph(escape(d_body), S_CARD_BODY)]]],
                colWidths=[col_w3d],
                rowHeights=[134],
            )
            dc.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, 0), CARD_BG),
                ('BOX', (0, 0), (0, 0), 0.5, CARD_BORDER),
                ('LINEBEFORE', (0, 0), (0, 0), 2.0, TEAL),
                ('VALIGN', (0, 0), (0, 0), 'TOP'),
                ('LEFTPADDING', (0, 0), (0, 0), 7),
                ('RIGHTPADDING', (0, 0), (0, 0), 7),
                ('TOPPADDING', (0, 0), (0, 0), 6),
                ('BOTTOMPADDING', (0, 0), (0, 0), 6),
            ]))
            deep_cards.append(dc)
        deep_grid = Table([[deep_cards[0], deep_cards[1], deep_cards[2]]], colWidths=[col_w3d + 4, col_w3d + 4, col_w3d + 4])
        deep_grid.setStyle(TableStyle([
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 4),
            ('TOPPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))
        story.append(deep_grid)

    # Role Focus & Independent Architecture Proof (Synthetic Data)
    story.append(Spacer(1, 6))
    story.append(section_bar('Role Focus & Independent Project (Synthetic Data)'))
    story.append(Spacer(1, 5))
    cat, c_title, c_tech, c_res, c_prob, _, c_choice, c_test, c_limit = cases[i]
    proof_content = [
        Paragraph(f'<b>Core Focus ({escape(title)}):</b> {escape(focuses[idx][0])}.', S_CARD_BODY),
        Spacer(1, 3),
        Paragraph(
            f'<b>{escape(c_title)}</b> &nbsp;<font color="#0f766e"><i>({escape(cat)} · {escape(c_tech)} · {escape(c_res)})</i></font>',
            S_CARD_TITLE,
        ),
        Paragraph(f'<b>Design Decision:</b> {escape(c_choice)}', S_CARD_BODY),
        Spacer(1, 2),
        Paragraph(f'<b>Synthetic Fixture Verification:</b> {escape(c_test)} <i>(Local synthetic demonstration; not a client deployment.)</i>', S_CARD_BODY),
        Spacer(1, 2),
        Paragraph(f'<b>Production Validation:</b> {escape(c_limit)}', S_CARD_BODY),
    ]
    proof_box = Table([[proof_content]], colWidths=[USABLE_W])
    proof_box.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, 0), CALLOUT_BG),
        ('BOX', (0, 0), (0, 0), 0.5, CARD_BORDER),
        ('LINEBEFORE', (0, 0), (0, 0), 2.5, TEAL),
        ('LEFTPADDING', (0, 0), (0, 0), 10),
        ('RIGHTPADDING', (0, 0), (0, 0), 10),
        ('TOPPADDING', (0, 0), (0, 0), 6),
        ('BOTTOMPADDING', (0, 0), (0, 0), 6),
    ]))
    story.append(proof_box)

    # Public Engineering Ecosystem
    story.append(Spacer(1, 6))
    story.append(section_bar('Public Engineering Ecosystem'))
    story.append(Spacer(1, 5))
    eco_cards = []
    for item in p['ecosystem']:
        ec = Table(
            [[[
                Paragraph(
                    f'<a href="{escape(item["url"])}" color="#0f172a"><b>{escape(item["title"])}</b></a>'
                    f' &nbsp;<font color="#0f766e"><b>[{escape(item["badge"])}]</b></font>',
                    S_CARD_TITLE,
                ),
                Paragraph(escape(item['description']), S_CARD_BODY),
            ]]],
            colWidths=[col_w2],
            rowHeights=[52],
        )
        ec.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, 0), CARD_BG),
            ('BOX', (0, 0), (0, 0), 0.5, CARD_BORDER),
            ('VALIGN', (0, 0), (0, 0), 'TOP'),
            ('LEFTPADDING', (0, 0), (0, 0), 8),
            ('RIGHTPADDING', (0, 0), (0, 0), 8),
            ('TOPPADDING', (0, 0), (0, 0), 6),
            ('BOTTOMPADDING', (0, 0), (0, 0), 6),
        ]))
        eco_cards.append(ec)
    eco_grid = Table(
        [[eco_cards[0], eco_cards[1]], [eco_cards[2], eco_cards[3]]],
        colWidths=[col_w2 + 4, col_w2 + 4],
    )
    eco_grid.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    story.append(eco_grid)

    # Education & Languages
    story.append(Spacer(1, 6))
    story.append(section_bar('Education & Languages'))
    story.append(Spacer(1, 4))
    edu = p['education']
    story.append(role_header_row(
        f'<b>{escape(edu["qualification"])}</b>, <i>{escape(edu["organization"])}</i>',
        edu['dates'],
        edu.get('location', ''),
        style=S_ROLE,
    ))
    story.append(Spacer(1, 3))
    story.append(Paragraph(
        f'<b>Languages:</b> {escape("  •  ".join(p["languages"]))}',
        S_CARD_BODY,
    ))

    canvas_cls = make_canvas_cls(f"{p['name']} · {role_subtitle}", 'santoshjammi29.github.io/SantoshJammiProfile')
    doc.build(story, canvasmaker=canvas_cls)
    assert doc.page == 2, f'{slug}.pdf rendered {doc.page} pages (expected 2)'

pages_url=p['pagesUrl']
base_writing=p['writing'].rstrip('/')
role_rows='\n'.join(
    f"| **{title}** | {focus} | [PDF](resume/{slug}.pdf) | [{cases[ci][1]}](docs/{ci+1:02}.md) |"
    for slug,title,focus,ci in p['roles']
)
skill_rows='\n'.join(
    f"| **{pillar['title']}** | {', '.join(pillar['items'])} | [{pillar['refLabel']}]({base_writing}{pillar['refPath']}) |"
    for pillar in p['skills']
)
exp_blocks='\n'.join(
    f"- **{org}** — *{role}* (`{dates}`)  \n  {summary}"
    for org,dates,role,summary in p['history']
)
eco_rows='\n'.join(
    f"| **[{item['title']}]({item['url']})** | `{item['badge']}` | {item['description']} |"
    for item in p['ecosystem']
)
case_rows=[]
for i,(cat,title,tech,result,problem,flow,choice,test,limit) in enumerate(cases):
    case_rows.append(f"| {cat} | **[{title}](docs/{i+1:02}.md)** | {tech} | `{result}` | {choice} |")
    steps=flow.split('|')
    diagram='\n'.join(f'    N{j}["{s}"]' for j,s in enumerate(steps))
    edges=' --> '.join(f'N{j}' for j in range(len(steps)))
    Path(f'docs/{i+1:02}.md').write_text(f"""# {title}

*{cat} · {tech} · {result}*

{problem}

```mermaid
flowchart TD
{diagram}
    {edges}
```

## Decision

{choice}

## Local verification

{test}

[Read the fixtures](../labs/run.py) · [Check output {i+1}](../labs/results.json)

## Production validation

{limit}
""",encoding='utf-8')

readme=f"""# {p['name']} · {p['identity']} & Lakehouse Architect

[![Live Interactive Portfolio](https://img.shields.io/badge/Live_Portfolio-GitHub_Pages-007064?style=for-the-badge)]({pages_url})
[![General Résumé PDF](https://img.shields.io/badge/R%C3%A9sum%C3%A9-General_PDF-1d4ed8?style=for-the-badge)](resume/general.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-santoshjammi29-0a66c2?style=for-the-badge)]({p['linkedin']})
[![Modern Data Engineer](https://img.shields.io/badge/Handbook-moderndataengineer.uk-334155?style=for-the-badge)]({p['writing']})

{p['summary']} **8+ years** delivering regulated banking data platforms, lakehouse migrations, and production cutovers across Azure, Databricks, and Microsoft Fabric.

> **Quick links:** [Live Interactive Portfolio]({pages_url}) · [General Résumé (PDF)](resume/general.pdf) · [LinkedIn]({p['linkedin']}) · [Engineering Handbook]({p['writing']}) · [Career Hub]({p['siteUrl']})

---

## Role-Tailored Résumés

Every résumé below is a deterministic, 2-page executive A4 PDF tailored to a specific hiring bar and paired with a verifiable engineering case study.

| Target Role | Core Focus | Résumé | Paired Case Study |
| :--- | :--- | :---: | :--- |
{role_rows}

---

## Core Technical Stack

| Pillar | Capabilities & Tools | Reference Track |
| :--- | :--- | :--- |
{skill_rows}

---

## Experience & Education

{exp_blocks}

- **Certifications:** {' · '.join(f'`{code}` {name}' for name, code in p['certifications'])}
- **Education:** {p['education']['qualification']} — {p['education']['organization']} (`{p['education']['dates']}`)

---

## End-to-End Delivery Focus

```mermaid
flowchart LR
    SRC["Banking Sources (CDC / Events)"] --> BRONZE["Bronze (ADLS Gen2 / Auto Loader)"]
    BRONZE --> SILVER["Silver (Databricks / Delta MERGE)"]
    SILVER --> GOLD["Gold (Microsoft Fabric / Direct Lake)"]
    GOV["Unity Catalog & Purview Governance"] -.-> SILVER
    GOV -.-> GOLD
    CICD["Azure DevOps YAML & DABs Release Gates"] -.-> BRONZE
    CICD -.-> SILVER
```

---

## Selected Engineering Case Studies

> **Note:** All demonstrations use **synthetic data**. The examples illustrate architectural design choices and local verification patterns; they do not represent client deployments or cloud benchmarks.

| Category | Case Study | Stack | Verified Fixture | Key Design Decision |
| :--- | :--- | :--- | :--- | :--- |
{chr(10).join(case_rows)}

---

## Public Engineering Ecosystem

| Resource | Scale | Overview |
| :--- | :---: | :--- |
{eco_rows}

---

<details>
<summary><strong>Deep-Dive Labs, Incident Runbooks &amp; Local Preview</strong></summary>

### Additional Engineering Artifacts
- **[Architecture Decisions](docs/decisions.md)** — Trade-off records for lakehouse, streaming, and release controls.
- **[15 Spark Sizing & Skew Exercises](labs/spark_trials.py)** — Reproducible local Python fixtures.
- **[30 Production Incident Scenarios](content/incidents.txt)** — Diagnostic checks and remediation responses across Spark, Delta, Fabric, and Azure DevOps.

### Local Preview & Verification
Open [index.html](index.html) directly in any browser—no web server, login, or API keys required.  
See [docs/maintenance.md](docs/maintenance.md) for rebuilding (`python3 labs/run.py && python3 build.py`) and running the full Python + DOM test suite.

</details>
"""
Path('README.md').write_text(readme,encoding='utf-8')
