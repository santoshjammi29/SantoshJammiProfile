import json
import runpy
from html import escape
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import (
    Flowable,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


def read(path):
    return Path(path).read_text(encoding='utf-8')


def load(path):
    return json.loads(read(path))


p = load('content/profile.json')
cases = load('content/cases.json')
scenarios = [r.split('|') for r in read('content/incidents.txt').splitlines()]
results = runpy.run_path('labs/run.py')['results']()
assert results == load('labs/results.json'), 'labs/results.json is out of sync with labs/run.py'
assert len(cases) == 8 and len(scenarios) == 30 and len(p['roles']) == 9, (
    f'Invariant failed: cases={len(cases)}, incidents={len(scenarios)}, roles={len(p["roles"])}'
)
focuses = load('content/focus.json')
data = dict(
    focus=focuses,
    profile=p,
    cases=cases,
    incidents=scenarios,
    results=results,
    code=read('labs/run.py'),
    trials=read('labs/spark_trials.py'),
)

# Isometric Medallion SVG used by index.html
svg = """<svg role="img" aria-label="Banking data flows from raw payments through validated records into published reports" viewBox="0 0 500 360">
<defs><pattern id="dot" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--muted-foreground)" opacity=".22"/></pattern>
<linearGradient id="surface" x2="1" y2=".45"><stop stop-color="#172554"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs>
<rect width="500" height="360" rx="12" fill="url(#dot)"/>"""
for i, (label, col) in enumerate([
    ('BRONZE · RAW PAYMENTS', '#60a5fa'),
    ('SILVER · VALIDATED', '#38bdf8'),
    ('GOLD · REPORTS', '#34d399'),
]):
    y = 258 - i * 82
    svg += f"""<g transform="translate(185 {y})">
    <path d="M-136 0L0 68 136 0V14L0 82 -136 14Z" fill="#0f172a" stroke="{col}" stroke-opacity=".85"/>
    <path d="M-136 0L0 -68 136 0 0 68Z" fill="url(#surface)" stroke="{col}" stroke-width="1.75"/>
    <g transform="matrix(1 .5 -1 .5 0 -47)" stroke="{col}" fill="none">"""
    for n in range(0, 95, 19):
        svg += f'<path opacity=".42" d="M0 {n}h94 M{n} 0v94"/>'
    if i == 2:
        for j, h in enumerate([16, 29, 46, 64]):
            svg += f'<path fill="{col}" d="M{16+j*18} 80v-{h}h10v{h}Z"/>'
    svg += (
        f'</g><path d="M110 -14h38l14 -14h140" stroke="var(--border-strong)" fill="none"/>'
        f'<circle cx="110" cy="-14" r="4" fill="{col}"/>'
        f'<text x="166" y="-34" fill="var(--foreground)" font-family="ui-monospace,monospace" '
        f'font-size="11.5" font-weight="600">{label}</text></g>'
    )
svg += '</svg>'

# Build shared style.css + index.html (external stylesheet cuts ~40 KB from every page)
Path('style.css').write_text(read('src/style.css'), encoding='utf-8')
html = (
    read('src/page.html')
    .replace('<div class="role" id="brief"></div>', '<div class="role" id="brief"></div>' + read('src/matcher.html'))
    .replace('<style>CSS_HERE</style>', '<link rel="stylesheet" href="style.css">')
    .replace('CSS_HERE', read('src/style.css'))
    .replace('SVG_HERE', svg)
    .replace('DATA_HERE', json.dumps(data).replace('</', '<\\/'))
    .replace('JS_HERE', read('src/site.js'))
)
Path('index.html').write_text(html, encoding='utf-8')

# Emit 3 lean focused companion pages (Cases, Incidents, JD Matcher) for calm scanning
def _subpage_shell(page_title, active, body_html, script_js=''):
    nav_links = [
        ('index.html', 'Overview', 'home'),
        ('cases.html', f'Cases ({len(cases)})', 'cases'),
        ('incidents.html', f'Incidents ({len(scenarios)})', 'incidents'),
        ('matcher.html', 'JD Matcher', 'matcher'),
        ('resume/general.pdf', 'General PDF', 'pdf'),
    ]
    nav_html = ''.join(
        f'<a href="{href}"' + (' aria-current="page"' if key == active else '') + f'>{label}</a>'
        for href, label, key in nav_links
    )
    script_tag = f'<script>{script_js}</script>' if script_js else ''
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(page_title)} · {escape(p['name'])}</title>
<link rel="stylesheet" href="style.css">
<style>
.subnav{{display:flex;flex-wrap:wrap;gap:.5rem;padding:.75rem 1.25rem;border-bottom:1px solid var(--border);background:var(--card)}}
.subnav a{{padding:.25rem .65rem;border-radius:.375rem;text-decoration:none;color:var(--foreground);font-size:.875rem;font-weight:600;border:1px solid transparent}}
.subnav a[aria-current="page"]{{border-color:var(--border-strong);background:var(--background)}}
.subwrap{{max-width:74ch;margin:0 auto;padding:1.5rem 1.25rem 3rem}}
.subcard{{border:1px solid var(--border);border-radius:.5rem;padding:1rem 1.15rem;margin-bottom:1rem;background:var(--card)}}
.subcard h2{{margin:.25rem 0 .4rem;font-size:1.1rem;line-height:1.3}}
.submeta{{font-size:.8rem;color:var(--muted-foreground);margin-bottom:.5rem}}
.subfilter{{width:100%;padding:.5rem .75rem;border:1px solid var(--border-strong);border-radius:.375rem;background:var(--background);color:var(--foreground);margin:.75rem 0 1.25rem;font-size:.95rem}}
</style>
</head>
<body>
<nav class="subnav" aria-label="Portfolio sections">{nav_html}<a href="{escape(p['writing'])}">moderndataengineer.uk ↗</a></nav>
<main class="subwrap">{body_html}</main>
{script_tag}
</body>
</html>
"""

cases_body = (
    f'<h1>Architecture Case Studies ({len(cases)})</h1>'
    '<p class="submeta">Synthetic local fixtures demonstrating design trade-offs and verification—not client deployments.</p>'
    + ''.join(
        f'<article class="subcard"><div class="submeta">{escape(cat)} · {escape(tech)} · <code>{escape(result)}</code></div>'
        f'<h2>{escape(title)}</h2><p>{escape(problem)}</p>'
        f'<p><strong>Decision:</strong> {escape(choice)}</p>'
        f'<p><strong>Verification:</strong> {escape(test)}</p>'
        f'<p class="submeta"><a href="docs/{i+1:02}.md">Markdown write-up</a></p></article>'
        for i, (cat, title, tech, result, problem, _flow, choice, test, _limit) in enumerate(cases)
    )
)
Path('cases.html').write_text(_subpage_shell('Case Studies', 'cases', cases_body), encoding='utf-8')

incidents_body = (
    f'<h1>Production Incident Playbooks ({len(scenarios)})</h1>'
    '<p class="submeta">Client-side filter across Spark, Delta, Fabric, SQL, and Azure DevOps triage patterns.</p>'
    '<label for="incSearch" class="submeta">Filter incidents</label>'
    '<input id="incSearch" class="subfilter" type="search" placeholder="Try: spill, skew, OOM, checkpoint…">'
    '<div id="incList">'
    + ''.join(
        f'<details class="subcard" open><summary><strong>{escape(row[0])}</strong>'
        f'{" — " + escape(row[1]) if len(row) > 1 else ""}</summary>'
        + (f'<p>{escape(" · ".join(row[2:]))}</p>' if len(row) > 2 else '')
        + '</details>'
        for row in scenarios
    )
    + '</div>'
)
incidents_js = (
    "const q=document.getElementById('incSearch'),items=[...document.querySelectorAll('#incList details')];"
    "q.addEventListener('input',()=>{const t=q.value.trim().toLowerCase();"
    "items.forEach(el=>{el.hidden=Boolean(t&&!el.textContent.toLowerCase().includes(t));});});"
)
Path('incidents.html').write_text(_subpage_shell('Incident Playbooks', 'incidents', incidents_body, incidents_js), encoding='utf-8')

matcher_roles_json = json.dumps(
    [{'slug': s, 'title': t, 'focus': f} for s, t, f, _ci in p['roles']]
).replace('</', '<\\/')
matcher_body = (
    '<h1>Local Job Description Matcher</h1>'
    '<p class="submeta">Runs 100% locally in your browser. Pasted text is never sent, logged, or saved.</p>'
    '<textarea id="jdInput" class="subfilter" rows="6" aria-label="Job description" '
    'placeholder="Paste job requirements (e.g. Azure DevOps YAML, Key Vault, Databricks, Delta Lake)…"></textarea>'
    '<div style="display:flex;gap:.5rem;margin-bottom:1rem">'
    '<button id="jdRun" type="button" class="primary">Match 9 Roles</button>'
    '<button id="jdClear" type="button" class="outline">Clear</button></div>'
    '<div id="jdResults" aria-live="polite"></div>'
    '<hr style="margin:1.5rem 0;border-color:var(--border)">'
    '<h2>All 9 Tailored 2-Page PDFs</h2><ul>'
    + ''.join(
        f'<li><a href="resume/{escape(slug)}.pdf"><strong>{escape(title)}</strong></a> — {escape(focus)}</li>'
        for slug, title, focus, _ci in p['roles']
    )
    + '</ul>'
)
matcher_js = (
    f"const roles={matcher_roles_json};"
    "const inp=document.getElementById('jdInput'),out=document.getElementById('jdResults');"
    "document.getElementById('jdRun').addEventListener('click',()=>{"
    "const words=(inp.value.toLowerCase().match(/[a-z0-9+#.-]{2,}/g)||[]);"
    "const uniq=[...new Set(words)];"
    "const ranked=roles.map(r=>{const hay=(r.title+' '+r.focus).toLowerCase();"
    "const hits=uniq.filter(w=>hay.includes(w));return {...r,score:hits.length,hits};})"
    ".sort((a,b)=>b.score-a.score).slice(0,3);"
    "out.innerHTML=ranked.map(r=>`<div class=\"subcard\"><strong>${r.title}</strong> (${r.score} overlaps) · "
    "<a href=\"resume/${r.slug}.pdf\">Download PDF</a></div>`).join('');});"
    "document.getElementById('jdClear').addEventListener('click',()=>{inp.value='';out.innerHTML='';});"
)
Path('matcher.html').write_text(_subpage_shell('JD Matcher', 'matcher', matcher_body, matcher_js), encoding='utf-8')

# ==============================================================================
# Executive 2-Page A4 PDF Generator (ATS-parsable, zero clipping, exact 2 pages)
# ==============================================================================
Path('resume').mkdir(exist_ok=True)

# Refined Executive Palette
INK = HexColor('#0f172a')          # Deep slate-navy (headings, name, orgs)
BODY = HexColor('#1e293b')         # Crisp dark slate (body text)
MUTED = HexColor('#475569')        # Secondary slate (dates, captions)
LIGHT_MUTED = HexColor('#64748b')  # Subtle footer / metadata
ACCENT = HexColor('#0f766e')       # Deep teal accent (links, KPI values, ticks)
ACCENT_SOFT = HexColor('#f0fdfa')  # Subtle teal tint for featured case callout
ACCENT_BORDER = HexColor('#b8e4de')
PILL_BG = HexColor('#ecfdf5')
PILL_BORDER = HexColor('#bbf7d0')
PILL_TEXT = HexColor('#0f766e')
CARD_BG = HexColor('#f8fafc')
CARD_BORDER = HexColor('#e2e8f0')
DIVIDER = HexColor('#cbd5e1')
DIVIDER_SOFT = HexColor('#e2e8f0')
RAIL_COLOR = HexColor('#cbd5e1')

# Skill pillar ordering per role (matches canonical pillar IDs in profile.json)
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

# Role-specific ordering indices (gracefully handles any list length changes in profile.json)
ROLE_ORDERING = {
    'general': {
        'tcs_order': [0, 1, 2, 3, 4],
        'cert_order': [0, 1, 2, 3, 4, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 1, 2],
    },
    'senior-data-engineer': {
        'tcs_order': [1, 0, 2, 4, 3],
        'cert_order': [1, 0, 2, 4, 3, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 1, 2],
    },
    'devops-engineer': {
        'tcs_order': [4, 0, 1, 2, 3],
        'cert_order': [5, 1, 0, 4, 3, 2],
        'summary_order': [0, 2, 1, 3],
        'outcomes_order': [2, 0, 1],
    },
    'databricks-engineer': {
        'tcs_order': [1, 2, 4, 0, 3],
        'cert_order': [1, 0, 4, 2, 3, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [1, 0, 2],
    },
    'ai-data-engineer': {
        'tcs_order': [1, 4, 0, 2, 3],
        'cert_order': [3, 0, 1, 4, 2, 5],
        'summary_order': [0, 3, 1, 2],
        'outcomes_order': [2, 0, 1],
    },
    'azure-data-engineer': {
        'tcs_order': [2, 1, 4, 0, 3],
        'cert_order': [1, 0, 5, 4, 2, 3],
        'summary_order': [0, 2, 1, 3],
        'outcomes_order': [1, 0, 2],
    },
    'data-platform-engineer': {
        'tcs_order': [0, 4, 1, 2, 3],
        'cert_order': [1, 5, 0, 4, 3, 2],
        'summary_order': [0, 2, 3, 1],
        'outcomes_order': [2, 0, 1],
    },
    'analytics-engineer': {
        'tcs_order': [3, 1, 2, 0, 4],
        'cert_order': [0, 2, 1, 4, 3, 5],
        'summary_order': [0, 1, 3, 2],
        'outcomes_order': [1, 0, 2],
    },
    'data-architect': {
        'tcs_order': [0, 1, 3, 4, 2],
        'cert_order': [0, 1, 2, 3, 4, 5],
        'summary_order': [0, 1, 2, 3],
        'outcomes_order': [0, 2, 1],
    },
}


def safe_reorder(items, order_indices):
    seen = set()
    out = []
    for idx in order_indices:
        if 0 <= idx < len(items) and idx not in seen:
            out.append(items[idx])
            seen.add(idx)
    for idx, item in enumerate(items):
        if idx not in seen:
            out.append(item)
    return out


PAGE_W, PAGE_H = A4
MARGIN_X = 34
USABLE_W = PAGE_W - 2 * MARGIN_X


def _measure_flowables(flowables, inner_w):
    heights = []
    for f in flowables:
        _, h = f.wrap(inner_w, 10000)
        heights.append(h)
    return heights, sum(heights)


class AccentRule(Flowable):
    def __init__(self, width=USABLE_W, height=1.2, color=ACCENT, track=DIVIDER_SOFT, accent_ratio=0.18):
        super().__init__()
        self.width = width
        self.height = height
        self.color = color
        self.track = track
        self.accent_ratio = accent_ratio

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFillColor(self.track)
        c.rect(0, 0, self.width, 0.7, stroke=0, fill=1)
        c.setFillColor(self.color)
        c.roundRect(0, 0, self.width * self.accent_ratio, self.height, self.height / 2.0, stroke=0, fill=1)
        c.restoreState()


class SectionHeader(Flowable):
    def __init__(self, title, width=USABLE_W, accent_color=ACCENT):
        super().__init__()
        self.title = title.upper()
        self.width = width
        self.accent_color = accent_color
        self.height = 14.5

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFont('Helvetica-Bold', 8.4)
        c.setFillColor(INK)
        # Subtle letter-spacing feel via clean bold uppercase + crisp teal marker
        c.setFillColor(self.accent_color)
        c.roundRect(0, 5.2, 2.4, 7.2, 1.0, stroke=0, fill=1)
        c.setFillColor(INK)
        c.drawString(6.5, 5.4, self.title)
        c.setFillColor(DIVIDER_SOFT)
        c.rect(0, 1.0, self.width, 0.65, stroke=0, fill=1)
        c.restoreState()


class PillBadge(Flowable):
    def __init__(self, text, bg=PILL_BG, border=PILL_BORDER, fg=PILL_TEXT,
                 font_size=6.4, pad_x=5.0, pad_y=1.9):
        super().__init__()
        self.text = text
        self.bg = bg
        self.border = border
        self.fg = fg
        self.font_size = font_size
        self.pad_x = pad_x
        self.pad_y = pad_y
        self.height = font_size + 2 * pad_y + 1.0
        self.width = 36

    def wrap(self, availWidth, availHeight):
        tw = stringWidth(self.text, 'Helvetica-Bold', self.font_size)
        self.width = min(availWidth, tw + 2 * self.pad_x)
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
        c.drawCentredString(self.width / 2.0, self.pad_y + 1.0, self.text)
        c.restoreState()


class RoundedCard(Flowable):
    def __init__(self, flowables, width, bg=CARD_BG, border=CARD_BORDER, radius=5.5,
                 pad_x=8.5, pad_y=5.5, accent=None, accent_pos='left', valign='top',
                 min_height=0, stroke_w=0.55):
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
        extra_left = 3.5 if (self.accent and self.accent_pos == 'left') else 0.0
        extra_top = 2.5 if (self.accent and self.accent_pos == 'top') else 0.0
        inner_w = max(12, self.width - 2 * self.pad_x - extra_left)
        self._heights, self._content_h = _measure_flowables(self.flowables, inner_w)
        self.height = max(self.min_height, self._content_h + 2 * self.pad_y + extra_top)
        return self.width, self.height

    def draw(self):
        c = self.canv
        w, h, r = self.width, self.height, self.radius
        c.saveState()
        c.setFillColor(self.bg)
        c.setStrokeColor(self.border)
        c.setLineWidth(self.stroke_w)
        c.roundRect(0, 0, w, h, r, stroke=1, fill=1)
        if self.accent:
            c.setFillColor(self.accent)
            if self.accent_pos == 'top':
                c.roundRect(r + 1.5, h - 2.3, max(12, w - 2 * (r + 1.5)), 1.8, 0.9, stroke=0, fill=1)
            elif self.accent_pos == 'left':
                c.roundRect(2.6, r + 1.0, 2.2, max(8, h - 2 * (r + 1.0)), 1.1, stroke=0, fill=1)
        extra_left = 3.5 if (self.accent and self.accent_pos == 'left') else 0.0
        extra_top = 2.5 if (self.accent and self.accent_pos == 'top') else 0.0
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
    def __init__(self, rows, total_width=USABLE_W, gap_x=6, gap_y=5.5):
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
            if cols == 0:
                self._row_heights.append(0)
                continue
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
            if cols == 0:
                continue
            card_w = (self.width - self.gap_x * (cols - 1)) / float(cols)
            for j, card in enumerate(row):
                card.drawOn(c, j * (card_w + self.gap_x), cur_y)
            cur_y -= self.gap_y


class MetricStrip(Flowable):
    def __init__(self, items, total_width=USABLE_W, radius=6.0):
        super().__init__()
        self.items = items
        self.width = total_width
        self.radius = radius
        self.height = 35

    def wrap(self, availWidth, availHeight):
        self.width = availWidth
        return self.width, self.height

    def draw(self):
        c = self.canv
        w, h, r = self.width, self.height, self.radius
        n = max(1, len(self.items))
        col_w = w / float(n)
        max_lbl_w = col_w - 8
        c.saveState()
        c.setFillColor(CARD_BG)
        c.setStrokeColor(CARD_BORDER)
        c.setLineWidth(0.6)
        c.roundRect(0, 0, w, h, r, stroke=1, fill=1)
        for i, (val, lbl) in enumerate(self.items):
            cx = i * col_w + col_w / 2.0
            if i > 0:
                c.setStrokeColor(DIVIDER_SOFT)
                c.setLineWidth(0.55)
                c.line(i * col_w, 7.5, i * col_w, h - 7.5)
            # Dynamically scale down font slightly if value or label is wide
            val_fs = 10.4
            while val_fs > 7.5 and stringWidth(str(val), 'Helvetica-Bold', val_fs) > max_lbl_w:
                val_fs -= 0.4
            lbl_upper = str(lbl).upper()
            lbl_fs = 6.1
            while lbl_fs > 4.9 and stringWidth(lbl_upper, 'Helvetica-Bold', lbl_fs) > max_lbl_w:
                lbl_fs -= 0.3
            c.setFont('Helvetica-Bold', val_fs)
            c.setFillColor(ACCENT)
            c.drawCentredString(cx, 17.5, str(val))
            c.setFont('Helvetica-Bold', lbl_fs)
            c.setFillColor(MUTED)
            c.drawCentredString(cx, 7.8, lbl_upper)
        c.restoreState()


def build_styles(compact=False):
    b_fs = 7.75 if compact else 8.05
    b_lead = 10.0 if compact else 10.65
    b_after = 1.2 if compact else 1.85
    sb_fs = 7.55 if compact else 7.85
    sb_lead = 9.75 if compact else 10.35
    sb_after = 1.0 if compact else 1.4
    cb_fs = 6.95 if compact else 7.2
    cb_lead = 8.95 if compact else 9.35
    return {
        'name': ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=19.5, leading=22, textColor=INK),
        'subtitle': ParagraphStyle('subtitle', fontName='Helvetica-Bold', fontSize=9.2, leading=11.5, textColor=ACCENT),
        'contact': ParagraphStyle('contact', fontName='Helvetica', fontSize=7.55, leading=10.0, textColor=MUTED),
        'role': ParagraphStyle('role', fontName='Helvetica-Bold', fontSize=8.9, leading=11.4, textColor=INK),
        'subrole': ParagraphStyle('subrole', fontName='Helvetica-Bold', fontSize=8.25, leading=10.6, textColor=INK),
        'date': ParagraphStyle('date', fontName='Helvetica', fontSize=7.7, leading=10.0, alignment=TA_RIGHT, textColor=MUTED),
        'bullet': ParagraphStyle('bullet', fontName='Helvetica', fontSize=b_fs, leading=b_lead, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=b_after),
        'subbullet': ParagraphStyle('subbullet', fontName='Helvetica', fontSize=sb_fs, leading=sb_lead, textColor=BODY, leftIndent=9, firstLineIndent=-7, spaceAfter=sb_after),
        'card_title': ParagraphStyle('ctitle', fontName='Helvetica-Bold', fontSize=7.9, leading=10.0, textColor=INK, spaceAfter=1.6),
        'card_body': ParagraphStyle('cbody', fontName='Helvetica', fontSize=cb_fs, leading=cb_lead, textColor=BODY),
        'case_meta': ParagraphStyle('cmeta', fontName='Helvetica-Oblique', fontSize=7.0, leading=9.0, textColor=MUTED, spaceAfter=2.0),
        'cert_title': ParagraphStyle('certt', fontName='Helvetica-Bold', fontSize=7.65, leading=9.6, textColor=INK),
    }


def role_header_row(left_markup, dates, location, style, date_style, width=USABLE_W):
    right_markup = f'<b>{escape(dates)}</b><br/>{escape(location)}' if location else f'<b>{escape(dates)}</b>'
    # Dynamic row height (NO rowHeights passed) — prevents any wrapped-line clipping
    t = Table(
        [[Paragraph(left_markup, style), Paragraph(right_markup, date_style)]],
        colWidths=[width - 112, 112],
    )
    t.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0.8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 1.4),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    return t


def make_canvas_cls(header_p2, footer_left, footer_mid, footer_url, github_url):
    class ExecutiveCanvas(Canvas):
        def __init__(self, *args, **kwargs):
            kwargs['invariant'] = 1
            super().__init__(*args, **kwargs)
            self._saved_page_states = []

        def showPage(self):
            mid_w = stringWidth(footer_mid, 'Helvetica-Bold', 7.4)
            self.linkURL(
                footer_url,
                (PAGE_W / 2 - mid_w / 2 - 4, 11, PAGE_W / 2 + mid_w / 2 + 4, 24),
                relative=0,
            )
            gh_lbl = 'GitHub'
            gh_w = stringWidth(gh_lbl, 'Helvetica', 7.4)
            self.linkURL(
                github_url,
                (PAGE_W - MARGIN_X - 36 - gh_w - 4, 11, PAGE_W - MARGIN_X - 36 + 4, 24),
                relative=0,
            )
            self._saved_page_states.append(dict(self.__dict__))
            self._startPage()

        def save(self):
            num_pages = len(self._saved_page_states)
            for state in self._saved_page_states:
                self.__dict__.update(state)
                self._draw_chrome(num_pages)
                super().showPage()
            super().save()

        def _draw_chrome(self, page_count):
            self.saveState()
            # Subtle running context header on Page 2+
            if self._pageNumber > 1:
                self.setFont('Helvetica', 7.1)
                self.setFillColor(LIGHT_MUTED)
                self.drawString(MARGIN_X, PAGE_H - 18, header_p2)
                self.setStrokeColor(DIVIDER_SOFT)
                self.setLineWidth(0.5)
                self.line(MARGIN_X, PAGE_H - 22, PAGE_W - MARGIN_X, PAGE_H - 22)

            # Footer rule & links
            self.setStrokeColor(DIVIDER)
            self.setLineWidth(0.55)
            self.line(MARGIN_X, 26, PAGE_W - MARGIN_X, 26)
            self.setFont('Helvetica', 7.4)
            self.setFillColor(LIGHT_MUTED)
            self.drawString(MARGIN_X, 15, footer_left)

            self.setFont('Helvetica-Bold', 7.4)
            self.setFillColor(ACCENT)
            self.drawCentredString(PAGE_W / 2, 15, footer_mid)

            self.setFont('Helvetica', 7.4)
            self.setFillColor(ACCENT)
            self.drawRightString(PAGE_W - MARGIN_X - 36, 15, 'GitHub')
            self.setFillColor(LIGHT_MUTED)
            self.drawRightString(PAGE_W - MARGIN_X, 15, f'{self._pageNumber} / {page_count}')
            self.restoreState()

    return ExecutiveCanvas


def build_role_metrics(slug):
    """Build KPI strip strictly from canonical profile.json (never hardcoded stale counts)."""
    base = list(p.get('keyMetrics', []))
    if len(base) >= 6:
        return base[:6]
    # Fallback safeguard if profile.json ever has fewer than 6 keyMetrics
    extras = [
        [str(len(p['certifications'])), 'Microsoft Certs'],
        [str(len(scenarios)), 'Incident Playbooks'],
        [str(len(cases)), 'Synthetic Labs'],
    ]
    for ex in extras:
        if len(base) >= 6:
            break
        base.append(ex)
    return base[:6]


def build_role_keywords(slug, title, ordered_pillars, ordered_certs):
    kws = [
        p['name'],
        title,
        p['identity'],
        'AI-Native Data Architecture',
        'Lakehouse',
        'Microsoft Fabric',
        'Azure Databricks',
        'Apache Spark',
        'Delta Lake',
        'Unity Catalog',
    ]
    for pillar in ordered_pillars[:3]:
        kws.append(pillar['title'])
        kws.extend(pillar['items'][:4])
    for _cname, ccode in ordered_certs:
        kws.append(ccode)
    # Deduplicate preserving order
    seen = set()
    uniq = []
    for k in kws:
        kl = k.lower()
        if kl not in seen:
            uniq.append(k)
            seen.add(kl)
    return ', '.join(uniq)


def build_pdf_story(idx, slug, title, focus, case_idx, compact=False):
    S = build_styles(compact=compact)
    gap_sm = 2.5 if compact else 4.0
    gap_md = 4.0 if compact else 6.0
    card_py = 4.2 if compact else 5.4
    story = []

    role_subtitle = title if idx > 1 else p['identity']
    ordering = ROLE_ORDERING.get(slug, ROLE_ORDERING['general'])
    skill_map = {pillar['id']: pillar for pillar in p['skills']}
    ordered_ids = ROLE_SKILL_ORDER.get(slug, [pl['id'] for pl in p['skills']])
    ordered_pillars = [skill_map[pid] for pid in ordered_ids if pid in skill_map]
    ordered_certs = safe_reorder(p['certifications'], ordering['cert_order'])

    # ---------------- PAGE 1 ----------------
    # Clean executive header with Name + Role + Contact Strip
    sub_right = ParagraphStyle('subright', parent=S['subtitle'], alignment=TA_RIGHT)
    header_tbl = Table(
        [[
            Paragraph(escape(p['name']), S['name']),
            Paragraph(escape(role_subtitle.upper()), sub_right),
        ]],
        colWidths=[USABLE_W * 0.56, USABLE_W * 0.44],
    )
    header_tbl.setStyle(TableStyle([
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 1.5),
        ('VALIGN', (0, 0), (-1, -1), 'BOTTOM'),
    ]))
    story.append(header_tbl)
    story.append(AccentRule(USABLE_W, height=1.4, accent_ratio=0.22))
    story.append(Spacer(1, 3.0))

    contact_parts = [
        f'<font color="#1e293b"><b>{escape(p["location"])}</b></font>',
        f'<a href="{escape(p["linkedin"])}" color="#0f766e">LinkedIn</a>',
        f'<a href="{escape(p["github"])}" color="#0f766e">GitHub</a>',
        f'<a href="{escape(p["pagesUrl"])}" color="#0f766e">Portfolio</a>',
        f'<a href="{escape(p["writing"])}" color="#0f766e">Modern Data Engineer</a>',
    ]
    story.append(Paragraph('&nbsp;&nbsp;&middot;&nbsp;&nbsp;'.join(contact_parts), S['contact']))
    story.append(Spacer(1, gap_md))

    # Executive Impact KPI Strip (dynamically pulled from profile.json)
    story.append(MetricStrip(build_role_metrics(slug), USABLE_W, radius=6.0))
    story.append(Spacer(1, gap_md))

    # Professional Summary
    story.append(SectionHeader('Executive Summary', USABLE_W))
    story.append(Spacer(1, gap_sm))
    base_summary = list(p['summaryBullets'])
    if idx > 1 and base_summary:
        base_summary[0] = focus
    for line_txt in safe_reorder(base_summary, ordering['summary_order']):
        story.append(Paragraph(f'<font color="#0f766e">&#9642;</font>&nbsp;&nbsp;{escape(line_txt)}', S['bullet']))

    # Professional Experience
    story.append(Spacer(1, gap_sm))
    story.append(SectionHeader('Professional Experience', USABLE_W))
    story.append(Spacer(1, gap_sm))
    for exp_idx, job in enumerate(p['experience']):
        if 'subroles' not in job:
            left = f'<b>{escape(job["role"])}</b> &nbsp;&middot;&nbsp; <i>{escape(job["org"])}</i>'
            story.append(role_header_row(left, job['dates'], job['location'], S['role'], S['date']))
            bullets = safe_reorder(job['bullets'], ordering['tcs_order']) if exp_idx == 0 else list(job['bullets'])
            for lead, detail in bullets:
                if lead:
                    txt = f'<font color="#0f766e">&#9642;</font>&nbsp;&nbsp;<b>{escape(lead)}:</b> {escape(detail)}'
                else:
                    txt = f'<font color="#0f766e">&#9642;</font>&nbsp;&nbsp;{escape(detail)}'
                story.append(Paragraph(txt, S['bullet']))
            story.append(Spacer(1, gap_sm))
        else:
            story.append(Paragraph(f'<b>{escape(job["org"])}</b>', S['role']))
            story.append(Spacer(1, 1.5))
            sub_flows = []
            inner_w = USABLE_W - 12
            for sr in job['subroles']:
                sub_flows.append(role_header_row(escape(sr['role']), sr['dates'], sr['location'], S['subrole'], S['date'], width=inner_w))
                for lead, detail in sr['bullets']:
                    if lead:
                        txt = f'<font color="#0f766e">&#9642;</font>&nbsp;&nbsp;<b>{escape(lead)}:</b> {escape(detail)}'
                    else:
                        txt = f'<font color="#0f766e">&#9642;</font>&nbsp;&nbsp;{escape(detail)}'
                    sub_flows.append(Paragraph(txt, S['subbullet']))
                sub_flows.append(Spacer(1, 1.2 if compact else 2.0))
            # Subtle vertical timeline rail (NO rowHeights!)
            rail_tbl = Table([[sub_flows]], colWidths=[USABLE_W])
            rail_tbl.setStyle(TableStyle([
                ('LINEBEFORE', (0, 0), (0, 0), 1.3, RAIL_COLOR),
                ('LEFTPADDING', (0, 0), (0, 0), 9),
                ('RIGHTPADDING', (0, 0), (0, 0), 0),
                ('TOPPADDING', (0, 0), (0, 0), 0.5),
                ('BOTTOMPADDING', (0, 0), (0, 0), 0.5),
            ]))
            story.append(rail_tbl)

    # Certifications (3x2 Dynamic Rounded Card Grid)
    story.append(Spacer(1, gap_sm))
    story.append(SectionHeader('Certifications', USABLE_W))
    story.append(Spacer(1, gap_sm))
    cert_cards = [
        RoundedCard(
            [Paragraph(escape(cert_name), S['cert_title']), Spacer(1, 2.5), PillBadge(cert_code)],
            width=(USABLE_W - 12) / 3.0,
            bg=CARD_BG, border=CARD_BORDER, radius=5.0, pad_x=7.5, pad_y=card_py,
            accent=None, valign='top', min_height=34 if compact else 38,
        )
        for cert_name, cert_code in ordered_certs
    ]
    cert_rows = [cert_cards[k:k + 3] for k in range(0, len(cert_cards), 3)]
    story.append(RoundedGrid(cert_rows, USABLE_W, gap_x=6, gap_y=4.5))

    # ---------------- PAGE 2 ----------------
    story.append(PageBreak())

    total_skills = sum(len(pl['items']) for pl in ordered_pillars)
    story.append(SectionHeader(f'Technical Capabilities ({total_skills} Core Competencies)', USABLE_W))
    story.append(Spacer(1, gap_sm))
    col_w2 = (USABLE_W - 6) / 2.0
    skill_cards = [
        RoundedCard(
            [
                Paragraph(escape(pillar['title']), S['card_title']),
                Paragraph(escape(' · '.join(pillar['items'])), S['card_body']),
            ],
            width=col_w2,
            bg=CARD_BG,
            border=CARD_BORDER,
            radius=5.5,
            pad_x=8.5,
            pad_y=card_py,
            accent=ACCENT if s_idx < 2 else None,
            accent_pos='top',
            valign='top',
        )
        for s_idx, pillar in enumerate(ordered_pillars)
    ]
    skill_rows = [skill_cards[r:r + 2] for r in range(0, len(skill_cards), 2)]
    story.append(RoundedGrid(skill_rows, USABLE_W, gap_x=6, gap_y=5.0))

    # Selected Outcomes (3-column calm card row)
    if p.get('corePillarsSummary'):
        story.append(Spacer(1, gap_md))
        story.append(SectionHeader('Selected Architecture Outcomes', USABLE_W))
        story.append(Spacer(1, gap_sm))
        ordered_outcomes = safe_reorder(p['corePillarsSummary'], ordering['outcomes_order'])
        col_w3 = (USABLE_W - 12) / 3.0
        outcome_cards = [
            RoundedCard(
                [
                    Paragraph(escape(d_title), S['card_title']),
                    Spacer(1, 1.5),
                    Paragraph(escape(d_body), S['card_body']),
                ],
                width=col_w3, bg=CARD_BG, border=CARD_BORDER, radius=5.5,
                pad_x=8, pad_y=card_py + 0.5, valign='top',
            )
            for d_title, d_body in ordered_outcomes
        ]
        story.append(RoundedGrid([outcome_cards], USABLE_W, gap_x=6, gap_y=5.0))

    # Featured Role Case Study (Synthetic Data Callout)
    story.append(Spacer(1, gap_md))
    story.append(SectionHeader('Featured Architecture Case Study (Synthetic Fixture)', USABLE_W))
    story.append(Spacer(1, gap_sm))
    cat, c_title, c_tech, c_res, c_prob, _, c_choice, c_test, c_limit = cases[case_idx]
    case_doc_url = f'{p["github"].rstrip("/")}/SantoshJammiProfile/blob/main/docs/{case_idx+1:02}.md'
    proof_content = [
        Paragraph(
            f'<a href="{escape(case_doc_url)}" color="#0f766e"><b>{escape(c_title)}</b></a>',
            S['card_title'],
        ),
        Paragraph(escape(f'{cat} · {c_tech} · Verified output: {c_res}'), S['case_meta']),
        Spacer(1, 2.2),
        Paragraph(f'<b>Role Focus:</b> {escape(focuses[idx][1])}', S['card_body']),
        Spacer(1, 2.0),
        Paragraph(f'<b>Decision:</b> {escape(c_choice)}', S['card_body']),
        Spacer(1, 2.0),
        Paragraph(
            f'<b>Local Verification:</b> {escape(c_test)} '
            f'<font color="#475569"><i>(Synthetic local fixture; not a client deployment.)</i></font>',
            S['card_body'],
        ),
        Spacer(1, 1.8),
        Paragraph(f'<b>Production Validation:</b> <font color="#475569">{escape(c_limit)}</font>', S['card_body']),
    ]
    story.append(RoundedCard(
        proof_content,
        width=USABLE_W,
        bg=ACCENT_SOFT,
        border=ACCENT_BORDER,
        radius=6.0,
        pad_x=10,
        pad_y=card_py + 1.0,
        accent=ACCENT,
        accent_pos='left',
        valign='top',
        stroke_w=0.65,
    ))

    # Public Engineering Ecosystem (Dynamic 2-column grid)
    story.append(Spacer(1, gap_md))
    story.append(SectionHeader('Public Engineering Ecosystem', USABLE_W))
    story.append(Spacer(1, gap_sm))
    eco_cards = [
        RoundedCard(
            [
                Paragraph(
                    f'<a href="{escape(item["url"])}" color="#0f172a"><b>{escape(item["title"])}</b></a>',
                    S['card_title'],
                ),
                PillBadge(item['badge'], font_size=6.1, pad_x=4.8, pad_y=1.6),
                Spacer(1, 2.2),
                Paragraph(escape(item['description']), S['card_body']),
            ],
            width=col_w2, bg=CARD_BG, border=CARD_BORDER, radius=5.5,
            pad_x=8.5, pad_y=card_py, valign='top',
        )
        for item in p['ecosystem']
    ]
    eco_rows = [eco_cards[r:r + 2] for r in range(0, len(eco_cards), 2)]
    story.append(RoundedGrid(eco_rows, USABLE_W, gap_x=6, gap_y=5.0))

    # Education & Languages
    story.append(Spacer(1, gap_md))
    story.append(SectionHeader('Education & Languages', USABLE_W))
    story.append(Spacer(1, gap_sm))
    edu = p['education']
    story.append(role_header_row(
        f'<b>{escape(edu["qualification"])}</b> &nbsp;&middot;&nbsp; <i>{escape(edu["organization"])}</i>',
        edu['dates'],
        edu.get('location', ''),
        S['role'],
        S['date'],
    ))
    story.append(Spacer(1, 2.5))
    story.append(Paragraph(
        f'<b>Languages:</b> {escape("  ·  ".join(p["languages"]))}',
        S['card_body'],
    ))

    meta_subject = f'{title} — {focus}'
    meta_keywords = build_role_keywords(slug, title, ordered_pillars, ordered_certs)
    return story, role_subtitle, meta_subject, meta_keywords


for idx, (slug, title, focus, case_idx) in enumerate(p['roles']):
    pdf_path = f'resume/{slug}.pdf'
    # Try comfortable spacing first; automatically switch to compact spacing if content spills past 2 pages
    for attempt_compact in (False, True):
        story, role_subtitle, meta_subject, meta_keywords = build_pdf_story(
            idx, slug, title, focus, case_idx, compact=attempt_compact,
        )
        top_m = 20 if attempt_compact else 24
        bot_m = 29 if attempt_compact else 32
        doc = SimpleDocTemplate(
            pdf_path,
            pagesize=A4,
            leftMargin=MARGIN_X,
            rightMargin=MARGIN_X,
            topMargin=top_m,
            bottomMargin=bot_m,
            title=f"{p['name']} — {title} | Executive Resume",
            author=p['name'],
            subject=meta_subject,
            keywords=meta_keywords,
            creator=f"{p['name']} Portfolio Generator",
        )
        canvas_cls = make_canvas_cls(
            header_p2=f"{p['name']}  ·  {role_subtitle}",
            footer_left=f"{p['name']} · {role_subtitle}",
            footer_mid='Interactive Portfolio',
            footer_url=p['pagesUrl'],
            github_url=p['github'],
        )
        doc.build(story, canvasmaker=canvas_cls)
        if doc.page == 2:
            break
    assert doc.page == 2, f'{slug}.pdf rendered {doc.page} pages (expected 2)'

# ==============================================================================
# Case Study Markdown Docs (docs/01.md – docs/08.md) & GitHub Profile README.md
# ==============================================================================
pages_url = p['pagesUrl']
base_writing = p['writing'].rstrip('/')

case_rows = []
for i, (cat, title, tech, result, problem, flow, choice, test, limit) in enumerate(cases):
    case_rows.append(f'| {cat} | **[{title}](docs/{i+1:02}.md)** | {tech} | `{result}` | {choice} |')
    steps = flow.split('|')
    diagram = '\n'.join(f'    N{j}["{s}"]' for j, s in enumerate(steps))
    edges = ' --> '.join(f'N{j}' for j in range(len(steps)))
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
""", encoding='utf-8')

role_rows = '\n'.join(
    f'| **{title}** | {focus} | [2-Page PDF](resume/{slug}.pdf) | [{cases[ci][1]}](docs/{ci+1:02}.md) |'
    for slug, title, focus, ci in p['roles']
)
skill_rows = '\n'.join(
    f"| **{pillar['title']}** | {', '.join(pillar['items'])} | [{pillar['refLabel']}]({base_writing}{pillar['refPath']}) |"
    for pillar in p['skills']
)
exp_blocks = '\n'.join(
    f'- **{org}** — *{role}* (`{dates}`): {summary}'
    for org, dates, role, summary in p['history']
)
eco_rows = '\n'.join(
    f"| **[{item['title']}]({item['url']})** | `{item['badge']}` | {item['description']} |"
    for item in p['ecosystem']
)
impact_headers = ' | '.join(f'**{val}**' for val, _ in p['keyMetrics'])
impact_sep = ' | '.join(':---:' for _ in p['keyMetrics'])
impact_labels = ' | '.join(lbl for _, lbl in p['keyMetrics'])

readme = f"""# {p['name']} — {p['identity']} & AI-Native Lakehouse Architect

[![Interactive Portfolio](https://img.shields.io/badge/Portfolio-Live_Site-0f766e?style=for-the-badge)]({pages_url})
[![Executive Résumé PDF](https://img.shields.io/badge/Resume-General_PDF-1d4ed8?style=for-the-badge)](resume/general.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0a66c2?style=for-the-badge)]({p['linkedin']})
[![Modern Data Engineer](https://img.shields.io/badge/Handbook-moderndataengineer.uk-334155?style=for-the-badge)]({p['writing']})

{p['summary']}

> **Direct Links:** [Interactive Portfolio & Local JD Matcher]({pages_url}) · [General 2-Page PDF](resume/general.pdf) · [LinkedIn]({p['linkedin']}) · [Engineering Handbook]({p['writing']}) · [Career Hub]({p['siteUrl']})

---

## Impact Snapshot

| {impact_headers} |
| {impact_sep} |
| {impact_labels} |

---

## Role-Tailored Résumés (9 Executive 2-Page A4 PDFs)

Every résumé below is deterministically generated from [`content/profile.json`](content/profile.json) as an ATS-parsable 2-page PDF with embedded clickable links, role-specific metadata, and a paired architectural case study.

| Target Role | Core Positioning | PDF | Paired Case Study |
| :--- | :--- | :---: | :--- |
{role_rows}

---

## Core 2026 AI-Native Data Architecture Stack

| Pillar | Capabilities & Tools | Reference Track |
| :--- | :--- | :--- |
{skill_rows}

---

## Reference Architecture

```mermaid
flowchart LR
    SRC["Sources (CDC / Events / Batch)"] --> BRONZE["Bronze (ADLS Gen2 / Auto Loader)"]
    BRONZE --> SILVER["Silver (Databricks / Delta MERGE)"]
    SILVER --> GOLD["Gold (Fabric / Direct Lake / Vector Ready)"]
    GOV["Unity Catalog / Purview / RBAC"] -.-> SILVER
    GOV -.-> GOLD
    CICD["Azure DevOps YAML / DABs / CI-CD"] -.-> BRONZE
    CICD -.-> SILVER
```

---

## Experience, Certifications & Education

{exp_blocks}

- **Microsoft Certifications:** {' · '.join(f'`{code}` {name}' for name, code in p['certifications'])}
- **Education:** {p['education']['qualification']} — {p['education']['organization']} (`{p['education']['dates']}`)

---

## Selected Architectural Case Studies (Synthetic Data)

> **Honest framing:** All case studies and lab outputs below use **synthetic data** to demonstrate reproducible local verification and architectural trade-offs. They are not client deployments or cloud benchmarks.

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
<summary><strong>Deep-Dive Labs, Incident Playbooks &amp; Local Build</strong></summary>

### Engineering Artifacts
- **[Architecture Decisions](docs/decisions.md)** — Trade-off records for lakehouse, streaming, and release controls.
- **[15 Spark Sizing & Skew Exercises](labs/spark_trials.py)** — Reproducible local Python fixtures.
- **[30 Production Incident Scenarios](content/incidents.txt)** — Diagnostic checks and remediation responses across Spark, Delta, Fabric, and Azure DevOps.

### Local Preview & Verification
Open [index.html](index.html) directly in any browser — no server, login, or API keys required. The Job Description Matcher runs **100% locally in-browser** and never sends, logs, or persists text.

```bash
python3 labs/run.py && python3 build.py
python3 -m unittest discover -s tests -v
node tests/site.mjs
```

</details>
"""
Path('README.md').write_text(readme, encoding='utf-8')
print(f'Built index.html, README.md, {len(cases)} case docs, and {len(p["roles"])} two-page PDFs successfully.')
