import json, runpy
from html import escape
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, Flowable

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
PILL_BG = HexColor('#eef2f6')
PILL_TEXT = HexColor('#334155')
CARD_BG = HexColor('#f8fafc')
CALLOUT_BG = HexColor('#f8fafc')
BORDER = HexColor('#cbd5e1')
CARD_BORDER = HexColor('#dbe4ee')
DIVIDER_SOFT = HexColor('#e2e8f0')

ROLE_SKILL_ORDER = {
    'general': ['lakehouse', 'compute', 'azure', 'dataops', 'analytics', 'finops'],
    'senior-data-engineer': ['lakehouse', 'compute', 'analytics', 'azure', 'dataops', 'finops'],
    'devops-engineer': ['dataops', 'azure', 'compute', 'lakehouse', 'finops', 'analytics'],
    'databricks-engineer': ['compute', 'lakehouse', 'dataops', 'azure', 'analytics', 'finops'],
    'ai-data-engineer': ['finops', 'compute', 'lakehouse', 'dataops', 'analytics', 'azure'],
    'azure-data-engineer': ['azure', 'lakehouse', 'compute', 'dataops', 'analytics', 'finops'],
    'data-platform-engineer': ['dataops', 'lakehouse', 'azure', 'analytics', 'compute', 'finops'],
    'analytics-engineer': ['analytics', 'lakehouse', 'compute', 'azure', 'dataops', 'finops'],
    'data-architect': ['lakehouse', 'dataops', 'analytics', 'azure', 'compute', 'finops'],
}

# Verified role-specific ordering & KPI strips (100% grounded in profile.json, cases.json, ecosystem — zero fabricated stats)
# TCS bullet indices: 0=Onsite Leadership, 1=Lakehouse/CDC, 2=Cloud FinOps/ADF, 3=Fabric/Power BI, 4=DevOps/YAML
# Cert indices: 0=DP-600, 1=DP-203, 2=PL-300, 3=AI-900, 4=DP-900, 5=AZ-900
# Outcomes indices: 0=Ordered CDC & Lakehouse, 1=SQL/Spark/Fabric Speed, 2=Governance/Releases/AI Data
ROLE_PROFILES = {
    'general': {
        'tcs_order': [0, 1, 2, 3, 4],
        'cert_order': [0, 1, 2, 3, 4, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 1, 2],
        'metrics': [['8+ Yrs', 'Regulated BFSI'], ['5TB+', 'Lakehouse Scale'], ['40%', 'Latency Cut'], ['100%', 'CDC Consistency'], ['0', 'Cutover Slippage'], ['6', 'Microsoft Certs']],
    },
    'senior-data-engineer': {
        'tcs_order': [1, 0, 2, 4, 3],
        'cert_order': [1, 0, 2, 4, 3, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 1, 2],
        'metrics': [['8+ Yrs', 'Regulated BFSI'], ['5TB+', 'Medallion Scale'], ['100%', 'CDC Consistency'], ['40%', 'Latency Cut'], ['0', 'Cutover Slippage'], ['6', 'Microsoft Certs']],
    },
    'devops-engineer': {
        'tcs_order': [4, 0, 1, 2, 3],
        'cert_order': [5, 1, 0, 4, 3, 2],
        'summary_order': [0, 2, 1, 3],
        'outcomes_order': [2, 0, 1],
        'metrics': [['4 Envs', 'Dev-QA-UAT-Prod'], ['0', 'Cutover Slippage'], ['152', 'SDLC Controls'], ['30', 'Incident Playbooks'], ['100%', 'Idempotent Runs'], ['AZ-900', 'Cloud Certified']],
    },
    'databricks-engineer': {
        'tcs_order': [1, 2, 4, 0, 3],
        'cert_order': [1, 0, 4, 2, 3, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [1, 0, 2],
        'metrics': [['5TB+', 'Delta Lakehouse'], ['40%', 'Latency Cut'], ['40%', 'Query Gain (LTI)'], ['100%', 'MERGE Integrity'], ['95', 'Arch Whiteboards'], ['DP-203', 'Azure DE Cert']],
    },
    'ai-data-engineer': {
        'tcs_order': [1, 4, 0, 2, 3],
        'cert_order': [3, 0, 1, 4, 2, 5],
        'summary_order': [0, 3, 1, 2],
        'outcomes_order': [2, 0, 1],
        'metrics': [['AI-900', 'Azure AI Cert'], ['14,300', 'Indexed Items'], ['5TB+', 'Governed Data'], ['8', 'Verified Fixtures'], ['100%', 'Tenant Isolation'], ['8+ Yrs', 'Regulated BFSI']],
    },
    'azure-data-engineer': {
        'tcs_order': [2, 1, 4, 0, 3],
        'cert_order': [1, 0, 5, 4, 2, 3],
        'summary_order': [0, 2, 1, 3],
        'outcomes_order': [1, 0, 2],
        'metrics': [['DP-203', 'Azure DE Cert'], ['40%', 'ADF/Lat Cut'], ['40%', 'Query Gain (LTI)'], ['5TB+', 'ADLS Gen2'], ['0', 'Cutover Slippage'], ['6', 'Microsoft Certs']],
    },
    'data-platform-engineer': {
        'tcs_order': [0, 4, 1, 2, 3],
        'cert_order': [1, 5, 0, 4, 3, 2],
        'summary_order': [0, 2, 3, 1],
        'outcomes_order': [2, 0, 1],
        'metrics': [['5+ Eng', 'Offshore Delivery'], ['0', 'Cutover Slippage'], ['30', 'Incident Playbooks'], ['152', 'SDLC Controls'], ['100%', 'CDC Consistency'], ['11', 'Lab Calculators']],
    },
    'analytics-engineer': {
        'tcs_order': [3, 1, 2, 0, 4],
        'cert_order': [0, 2, 1, 4, 3, 5],
        'summary_order': [0, 1, 3, 2],
        'outcomes_order': [1, 0, 2],
        'metrics': [['DP-600', 'Fabric Cert'], ['PL-300', 'Power BI Cert'], ['25%', 'Report Speed'], ['15%', 'T-SQL Gain'], ['20%', 'Model Accuracy'], ['0', 'Refresh Failures']],
    },
    'data-architect': {
        'tcs_order': [0, 1, 3, 4, 2],
        'cert_order': [0, 1, 2, 3, 4, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 2, 1],
        'metrics': [['8+ Yrs', 'Regulated BFSI'], ['5+ Eng', 'Team Led'], ['0', 'Cutover Slippage'], ['3,591', 'Arch Scenarios'], ['95', 'Whiteboards'], ['6', 'Microsoft Certs']],
    },
}

class PillBadge(Flowable):
    def __init__(self, text, bg=PILL_BG, border=CARD_BORDER, fg=PILL_TEXT, font_size=6.7, pad_x=5.5, pad_y=2.2):
        super().__init__()
        self.text = text
        self.bg = bg
        self.border = border
        self.fg = fg
        self.font_size = font_size
        self.pad_x = pad_x
        self.pad_y = pad_y
        self.height = font_size + 2 * pad_y + 1.0
        self.width = 40

    def wrap(self, availWidth, availHeight):
        from reportlab.pdfbase.pdfmetrics import stringWidth
        tw = stringWidth(self.text, 'Helvetica-Bold', self.font_size)
        self.width = tw + 2 * self.pad_x
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFillColor(self.bg)
        c.setStrokeColor(self.border)
        c.setLineWidth(0.5)
        c.roundRect(0, 0, self.width, self.height, self.height / 2.0, stroke=1, fill=1)
        c.setFont('Helvetica-Bold', self.font_size)
        c.setFillColor(self.fg)
        c.drawCentredString(self.width / 2.0, self.pad_y + 1.1, self.text)
        c.restoreState()

PAGE_W, PAGE_H = A4
MARGIN_X = 34
USABLE_W = PAGE_W - 2 * MARGIN_X

class RoundedSectionBar(Flowable):
    def __init__(self, title, width=USABLE_W):
        super().__init__()
        self.title = title.upper()
        self.width = width
        self.height = 14

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFont('Helvetica-Bold', 9.0)
        c.setFillColor(INK)
        c.drawString(0, 5.2, self.title)
        # Subtle full-width hairline track only (no green/teal accent bar)
        c.setFillColor(DIVIDER_SOFT)
        c.roundRect(0, 0.8, self.width, 0.9, 0.45, stroke=0, fill=1)
        c.restoreState()


def section_bar(title):
    return RoundedSectionBar(title, USABLE_W)


def _measure_flowables(flowables, inner_w):
    heights = []
    for f in flowables:
        _, h = f.wrap(inner_w, 10000)
        heights.append(h)
    return heights, sum(heights)


class RoundedCard(Flowable):
    def __init__(self, flowables, width, bg=CARD_BG, border=CARD_BORDER, radius=6.5,
                 pad_x=9, pad_y=6, accent=None, accent_pos='top', valign='top', min_height=0,
                 stroke_w=0.6):
        super().__init__()
        self.flowables = flowables
        self.width = width
        self.bg = bg
        self.border = border
        self.radius = radius
        self.pad_x = pad_x
        self.pad_y = pad_y
        self.accent = accent
        self.accent_pos = accent_pos
        self.valign = valign
        self.min_height = min_height
        self.stroke_w = stroke_w
        self._heights = []
        self._content_h = 0
        self.height = min_height

    def wrap(self, availWidth, availHeight):
        extra_left = 3.0 if (self.accent and self.accent_pos == 'left') else 0.0
        extra_top = 2.0 if (self.accent and self.accent_pos == 'top') else 0.0
        inner_w = max(10, self.width - 2 * self.pad_x - extra_left)
        self._heights, self._content_h = _measure_flowables(self.flowables, inner_w)
        self.height = max(self.min_height, self._content_h + 2 * self.pad_y + extra_top)
        return self.width, self.height

    def draw(self):
        c = self.canv
        w, h, r = self.width, self.height, self.radius
        c.saveState()
        # Rounded card body
        c.setFillColor(self.bg)
        c.setStrokeColor(self.border)
        c.setLineWidth(self.stroke_w)
        c.roundRect(0, 0, w, h, r, stroke=1, fill=1)
        # Clean rounded inset accent pill (never juts past corner radius)
        if self.accent:
            c.setFillColor(self.accent)
            if self.accent_pos == 'top':
                c.roundRect(r + 2, h - 2.6, max(12, w - 2 * (r + 2)), 2.0, 1.0, stroke=0, fill=1)
            elif self.accent_pos == 'left':
                c.roundRect(3.2, r + 1.5, 2.2, max(8, h - 2 * (r + 1.5)), 1.1, stroke=0, fill=1)
        # Draw inner flowables
        extra_left = 3.0 if (self.accent and self.accent_pos == 'left') else 0.0
        extra_top = 2.0 if (self.accent and self.accent_pos == 'top') else 0.0
        inner_x = self.pad_x + extra_left
        if self.valign == 'middle':
            cur_y = (h - extra_top + self._content_h) / 2.0
        else:
            cur_y = h - self.pad_y - extra_top
        for f, fh in zip(self.flowables, self._heights):
            cur_y -= fh
            f.drawOn(c, inner_x, cur_y)
        c.restoreState()


class RoundedGrid(Flowable):
    def __init__(self, rows, total_width=USABLE_W, gap_x=6, gap_y=6):
        super().__init__()
        self.rows = rows
        self.width = total_width
        self.gap_x = gap_x
        self.gap_y = gap_y
        self._row_heights = []
        self.height = 0

    def wrap(self, availWidth, availHeight):
        self._row_heights = []
        for row in self.rows:
            cols = len(row)
            card_w = (self.width - self.gap_x * (cols - 1)) / float(cols)
            max_h = 0
            for card in row:
                card.width = card_w
                _, ch = card.wrap(card_w, availHeight)
                max_h = max(max_h, ch)
            for card in row:
                card.height = max_h
            self._row_heights.append(max_h)
        self.height = sum(self._row_heights) + self.gap_y * max(0, len(self.rows) - 1)
        return self.width, self.height

    def draw(self):
        c = self.canv
        cur_y = self.height
        for row, rh in zip(self.rows, self._row_heights):
            cur_y -= rh
            cols = len(row)
            card_w = (self.width - self.gap_x * (cols - 1)) / float(cols)
            for j, card in enumerate(row):
                card.drawOn(c, j * (card_w + self.gap_x), cur_y)
            cur_y -= self.gap_y


class RoundedMetricStrip(Flowable):
    def __init__(self, items, total_width=USABLE_W, radius=7.5):
        super().__init__()
        self.items = items
        self.width = total_width
        self.radius = radius
        self.height = 36

    def draw(self):
        c = self.canv
        w, h, r = self.width, self.height, self.radius
        n = len(self.items)
        col_w = w / float(n)
        c.saveState()
        c.setFillColor(CARD_BG)
        c.setStrokeColor(CARD_BORDER)
        c.setLineWidth(0.7)
        c.roundRect(0, 0, w, h, r, stroke=1, fill=1)
        for i, (val, lbl) in enumerate(self.items):
            cx = i * col_w + col_w / 2.0
            if i > 0:
                c.setStrokeColor(DIVIDER_SOFT)
                c.setLineWidth(0.6)
                c.line(i * col_w, 8, i * col_w, h - 9)
            c.setFont('Helvetica-Bold', 10.6)
            c.setFillColor(TEAL)
            c.drawCentredString(cx, 17.5, val)
            c.setFont('Helvetica-Bold', 6.4)
            c.setFillColor(MUTED)
            c.drawCentredString(cx, 8.0, lbl.upper())
        c.restoreState()

S_TITLE = ParagraphStyle('title', fontName='Helvetica', fontSize=11, leading=24, alignment=TA_CENTER, textColor=INK)
S_CONTACT = ParagraphStyle('contact', fontName='Helvetica', fontSize=7.7, leading=10.5, alignment=TA_CENTER, textColor=MUTED)
S_SEC = ParagraphStyle('sec', fontName='Helvetica-Bold', fontSize=9.2, leading=11.5, textColor=INK)
S_ROLE = ParagraphStyle('role', fontName='Helvetica-Bold', fontSize=9.2, leading=11.8, textColor=INK)
S_SUBROLE = ParagraphStyle('subrole', fontName='Helvetica-Bold', fontSize=8.6, leading=11.2, textColor=INK)
S_DATE = ParagraphStyle('date', fontName='Helvetica', fontSize=8.0, leading=10.4, alignment=TA_RIGHT, textColor=MUTED)
S_BULLET = ParagraphStyle('bullet', fontName='Helvetica', fontSize=8.1, leading=10.8, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=1.8)
S_SUBBULLET = ParagraphStyle('subbullet', fontName='Helvetica', fontSize=7.9, leading=10.5, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=1.4)
S_CARD_TITLE = ParagraphStyle('ctitle', fontName='Helvetica-Bold', fontSize=8.0, leading=10.2, textColor=INK, spaceAfter=1.8)
S_CARD_BODY = ParagraphStyle('cbody', fontName='Helvetica', fontSize=7.25, leading=9.35, textColor=BODY)
S_METRIC_VAL = ParagraphStyle('mval', fontName='Helvetica-Bold', fontSize=11.0, leading=12.8, alignment=TA_CENTER, textColor=TEAL)
S_METRIC_LBL = ParagraphStyle('mlbl', fontName='Helvetica', fontSize=6.6, leading=8.0, alignment=TA_CENTER, textColor=MUTED)
S_CERT_TITLE = ParagraphStyle('certt', fontName='Helvetica-Bold', fontSize=7.9, leading=10.0, textColor=INK)
S_CERT_CODE = ParagraphStyle('certc', fontName='Helvetica-BoldOblique', fontSize=7.5, leading=9.5, textColor=TEAL)

# (section_bar is defined via RoundedSectionBar above)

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

def make_canvas_cls(footer_left, footer_mid, footer_url):
    class NumberedCanvas(Canvas):
        def __init__(self, *args, **kwargs):
            kwargs['invariant'] = 1
            super().__init__(*args, **kwargs)
            self._saved_page_states = []

        def showPage(self):
            from reportlab.pdfbase.pdfmetrics import stringWidth
            mid_w = stringWidth(footer_mid, 'Helvetica', 7.8)
            self.linkURL(
                footer_url,
                (PAGE_W / 2 - mid_w / 2 - 2, 12, PAGE_W / 2 + mid_w / 2 + 2, 24),
                relative=0,
            )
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
            self.setFillColor(TEAL)
            self.drawCentredString(PAGE_W / 2, 15, footer_mid)
            self.setFillColor(MUTED)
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
        topMargin=22,
        bottomMargin=30,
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
        f'<a href="{escape(p["linkedin"])}" color="#0f766e">LinkedIn</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["github"])}" color="#0f766e">GitHub</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["pagesUrl"])}" color="#0f766e">Portfolio</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<a href="{escape(p["writing"])}" color="#0f766e">Modern Data Engineer</a>'
        f'&nbsp;&nbsp;•&nbsp;&nbsp;'
        f'<font color="#1e293b">{escape(p["location"])}</font>'
    )
    story.append(Paragraph(contact_html, S_CONTACT))
    story.append(Spacer(1, 5))

    rp = ROLE_PROFILES.get(slug, ROLE_PROFILES['general'])
    # Executive Impact Strip (Role-Tailored Rounded KPI Pill Bar)
    story.append(RoundedMetricStrip(rp['metrics'], USABLE_W, radius=7.5))
    story.append(Spacer(1, 5))

    # Professional Summary
    story.append(section_bar('Professional Summary'))
    story.append(Spacer(1, 3))
    base_summary = list(p['summaryBullets'])
    if idx > 1:
        base_summary[0] = focus
    summary_lines = [base_summary[si] for si in rp['summary_order']]
    for line_txt in summary_lines:
        story.append(Paragraph(f'<font color="#94a3b8">•</font>&nbsp;&nbsp;{escape(line_txt)}', S_BULLET))

    # Professional Experience
    story.append(Spacer(1, 3))
    story.append(section_bar('Professional Experience'))
    story.append(Spacer(1, 3))
    for exp_idx, job in enumerate(p['experience']):
        if 'subroles' not in job:
            left = f'<b>{escape(job["role"])}</b>, <i>{escape(job["org"])}</i>'
            story.append(role_header_row(left, job['dates'], job['location']))
            bullets = [job['bullets'][bi] for bi in rp['tcs_order']] if exp_idx == 0 else list(job['bullets'])
            for _lead, detail in bullets:
                story.append(Paragraph(
                    f'<font color="#94a3b8">•</font>&nbsp;&nbsp;{escape(detail)}',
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
                for _lead, detail in sr['bullets']:
                    sub_flows.append(Paragraph(
                        f'<font color="#94a3b8">•</font>&nbsp;&nbsp;{escape(detail)}',
                        S_SUBBULLET,
                    ))
                sub_flows.append(Spacer(1, 1.5))
            bar_tbl = Table([[sub_flows]], colWidths=[USABLE_W])
            bar_tbl.setStyle(TableStyle([
                ('LEFTPADDING', (0, 0), (0, 0), 10),
                ('RIGHTPADDING', (0, 0), (0, 0), 0),
                ('TOPPADDING', (0, 0), (0, 0), 0),
                ('BOTTOMPADDING', (0, 0), (0, 0), 0),
            ]))
            story.append(bar_tbl)

    # Certifications (3x2 Rounded Card Grid on Page 1)
    story.append(Spacer(1, 4))
    story.append(section_bar('Certifications'))
    story.append(Spacer(1, 5))
    ordered_certs = [p['certifications'][ci] for ci in rp['cert_order']]
    cert_cards = [
        RoundedCard(
            [Paragraph(escape(cert_name), S_CERT_TITLE), Spacer(1, 3.0), PillBadge(cert_code)],
            width=(USABLE_W - 12) / 3.0,
            bg=CARD_BG, border=CARD_BORDER, radius=6.0, pad_x=8, pad_y=5.0,
            accent=None, valign='middle', min_height=40,
        )
        for cert_name, cert_code in ordered_certs
    ]
    story.append(RoundedGrid([cert_cards[0:3], cert_cards[3:6]], USABLE_W, gap_x=6, gap_y=5))

    # Page 2
    story.append(PageBreak())

    # Technical Competencies (2x3 Rounded Pillar Grid — sorted per role so top 2 pillars lead Row 1)
    story.append(section_bar('Technical Skills & Architecture Matrix (72 Core Capabilities)'))
    story.append(Spacer(1, 4.5))
    col_w2 = (USABLE_W - 6) / 2.0
    skill_map = {pillar['id']: pillar for pillar in p['skills']}
    ordered_ids = ROLE_SKILL_ORDER.get(slug, [pl['id'] for pl in p['skills']])
    ordered_pillars = [skill_map[pid] for pid in ordered_ids if pid in skill_map]
    skill_cards = [
        RoundedCard(
            [Paragraph(escape(pillar['title']), S_CARD_TITLE), Paragraph(escape(' · '.join(pillar['items'])), S_CARD_BODY)],
            width=col_w2, bg=CARD_BG, border=CARD_BORDER, radius=6.5, pad_x=9, pad_y=5.5,
            accent=None, valign='top',
        )
        for pillar in ordered_pillars
    ]
    story.append(RoundedGrid(
        [[skill_cards[r], skill_cards[r + 1]] for r in range(0, len(skill_cards), 2)],
        USABLE_W, gap_x=6, gap_y=5.5,
    ))

    # Architecture & Delivery Highlights (3-col calm cards — no bold inline prefixes)
    if p.get('corePillarsSummary'):
        story.append(Spacer(1, 5.5))
        story.append(section_bar('Selected Outcomes'))
        story.append(Spacer(1, 4.5))
        col_w3d = (USABLE_W - 12) / 3.0
        ordered_outcomes = [p['corePillarsSummary'][oi] for oi in rp['outcomes_order']]
        deep_cards = [
            RoundedCard(
                [Paragraph(escape(d_title), S_CARD_TITLE), Spacer(1, 1.5), Paragraph(escape(d_body), S_CARD_BODY)],
                width=col_w3d, bg=CARD_BG, border=CARD_BORDER, radius=6.5, pad_x=8, pad_y=6.5,
                accent=None, valign='top',
            )
            for d_title, d_body in ordered_outcomes
        ]
        story.append(RoundedGrid([deep_cards], USABLE_W, gap_x=6, gap_y=5.5))

    # Role Focus & Independent Architecture Proof (calm, scannable prose — no bold side labels)
    story.append(Spacer(1, 6))
    story.append(section_bar('Featured Case Study (Synthetic Data)'))
    story.append(Spacer(1, 4.5))
    cat, c_title, c_tech, c_res, c_prob, _, c_choice, c_test, c_limit = cases[i]
    case_doc_url = f'{p["github"].rstrip("/")}/SantoshJammiProfile/blob/main/docs/{i+1:02}.md'
    proof_content = [
        Paragraph(
            f'<a href="{escape(case_doc_url)}" color="#0f766e"><b>{escape(c_title)}</b></a>'
            f' &nbsp;<font color="#475569"><i>{escape(cat)} · {escape(c_tech)} · {escape(c_res)}</i></font>',
            S_CARD_TITLE,
        ),
        Spacer(1, 2),
        Paragraph(escape(focuses[idx][1]), S_CARD_BODY),
        Spacer(1, 2.5),
        Paragraph(escape(c_choice), S_CARD_BODY),
        Spacer(1, 2.5),
        Paragraph(f'<font color="#475569">{escape(c_test)} <i>(Local synthetic fixture; not a client deployment.)</i></font>', S_CARD_BODY),
        Spacer(1, 2),
        Paragraph(f'<font color="#475569">Next validation: {escape(c_limit)}</font>', S_CARD_BODY),
    ]
    story.append(RoundedCard(
        proof_content, width=USABLE_W, bg=CALLOUT_BG, border=CARD_BORDER, radius=7.5,
        pad_x=10, pad_y=7, accent=None, valign='top', stroke_w=0.7,
    ))

    # Public Engineering Ecosystem (2x2 Rounded Card Grid)
    story.append(Spacer(1, 5.5))
    story.append(section_bar('Public Engineering Ecosystem'))
    story.append(Spacer(1, 4.5))
    eco_cards = [
        RoundedCard(
            [
                Paragraph(
                    f'<a href="{escape(item["url"])}" color="#0f172a"><b>{escape(item["title"])}</b></a>',
                    S_CARD_TITLE,
                ),
                PillBadge(item['badge'], font_size=6.3, pad_x=5.0, pad_y=1.8),
                Spacer(1, 2.5),
                Paragraph(escape(item['description']), S_CARD_BODY),
            ],
            width=col_w2, bg=CARD_BG, border=CARD_BORDER, radius=6.5, pad_x=9, pad_y=6.0,
            valign='top',
        )
        for item in p['ecosystem']
    ]
    story.append(RoundedGrid([[eco_cards[0], eco_cards[1]], [eco_cards[2], eco_cards[3]]], USABLE_W, gap_x=6, gap_y=5.5))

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

    canvas_cls = make_canvas_cls(f"{p['name']} · {role_subtitle}", 'Portfolio', p['pagesUrl'])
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
