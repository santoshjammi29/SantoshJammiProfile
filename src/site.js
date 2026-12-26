const el = id => document.getElementById(id);
const { profile, cases, results, incidents } = data;
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

el('intro').textContent = profile.summary;

/* ── 1. Four-Theme System (Dark / Light / Grey / E-Ink) + Meta Sync ── */
const THEMES = ['dark', 'light', 'grey', 'e-ink'];
function applyTheme(name, persist = true) {
  const mode = THEMES.includes(name) ? name : 'dark';
  THEMES.forEach(t => {
    document.documentElement.classList.toggle(t, t === mode);
    document.body.classList.toggle(t, t === mode);
  });
  const isLightLike = mode === 'light' || mode === 'e-ink';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = isLightLike ? 'light' : 'dark';
  const tc = document.querySelector('meta[name="theme-color"]');
  const THEME_COLORS = { dark: '#0A0A0B', light: '#f8f8fc', grey: '#18191c', 'e-ink': '#f7f6f2' };
  if (tc) tc.content = THEME_COLORS[mode] || '#0A0A0B';
  const themeBtn = el('theme');
  if (themeBtn) {
    themeBtn.textContent = mode === 'light' ? '☾' : '☼';
    themeBtn.setAttribute('aria-pressed', String(mode === 'light'));
    themeBtn.setAttribute('aria-label', mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }
  document.querySelectorAll('[data-theme-opt]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeOpt === mode));
  });
  if (persist) {
    try { localStorage.setItem('theme', mode); } catch {}
  }
}

try {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme && THEMES.includes(savedTheme)) applyTheme(savedTheme, false);
  else applyTheme('dark', false);
} catch {
  applyTheme('dark', false);
}

el('theme').onclick = () => {
  const isLight = document.body.classList.contains('light');
  applyTheme(isLight ? 'dark' : 'light');
};

document.querySelectorAll('[data-theme-opt]').forEach(btn => {
  btn.onclick = () => applyTheme(btn.dataset.themeOpt);
});

window.addEventListener('storage', e => {
  if (e.key === 'theme' && e.newValue && THEMES.includes(e.newValue)) {
    applyTheme(e.newValue, false);
  }
});

/* ── 2. Dynamic Text Scale Controls ── */
const SCALES = { sm: '90%', base: '100%', lg: '110%', xl: '120%' };
function applyScale(scale, persist = true) {
  const key = SCALES[scale] ? scale : 'base';
  Object.keys(SCALES).forEach(k => document.documentElement.classList.toggle('scale-' + k, k === key));
  const lbl = el('scaleLabel');
  if (lbl) lbl.textContent = SCALES[key];
  document.querySelectorAll('[data-scale-opt]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.scaleOpt === key));
  });
  if (persist) {
    try { localStorage.setItem('text-scale', key); } catch {}
  }
}
try {
  applyScale(localStorage.getItem('text-scale') || 'base', false);
} catch {
  applyScale('base', false);
}
document.querySelectorAll('[data-scale-opt]').forEach(btn => {
  btn.onclick = () => applyScale(btn.dataset.scaleOpt);
});

/* ── 3. Collapsible Sidebar & Mobile Drawer ── */
const sidebar = el('sidebar');
const backdrop = el('sidebarBackdrop');
const sidebarToggle = el('sidebarToggle');
const mobileMenuBtn = el('mobileMenuBtn');

if (sidebarToggle && sidebar) {
  sidebarToggle.onclick = () => {
    const collapsed = sidebar.classList.toggle('collapsed');
    sidebarToggle.textContent = collapsed ? '›' : '‹';
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
    sidebarToggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
  };
}

function setMobileMenu(open) {
  if (!sidebar || !backdrop || !mobileMenuBtn) return;
  sidebar.classList.toggle('mobile-open', open);
  backdrop.hidden = !open;
  mobileMenuBtn.setAttribute('aria-expanded', String(open));
}
if (mobileMenuBtn) mobileMenuBtn.onclick = () => setMobileMenu(!sidebar.classList.contains('mobile-open'));
if (backdrop) backdrop.onclick = () => setMobileMenu(false);
document.querySelectorAll('.sidebar .nav-link').forEach(a => {
  a.addEventListener('click', () => setMobileMenu(false));
});

/* ── 4. Skills Matrix & Ecosystem Cards ── */
const BADGE_CLASS = {
  blue: 'badge-blue',
  cyan: 'badge-cyan',
  sky: 'badge-cyan',
  emerald: 'badge-emerald',
  purple: 'badge-purple',
  amber: 'badge-amber'
};

function renderSkills(query = '') {
  const grid = el('skillsGrid');
  if (!grid || !profile.skills) return;
  const q = query.trim().toLowerCase();
  const baseUrl = (profile.writing || 'https://moderndataengineer.uk/').replace(/\/$/, '');
  const html = profile.skills.map(pillar => {
    const matchesPillar = !q || pillar.title.toLowerCase().includes(q) || pillar.items.some(i => i.toLowerCase().includes(q));
    if (!matchesPillar) return '';
    const chips = pillar.items.map(item => {
      const hit = q && item.toLowerCase().includes(q);
      return `<span class="skill-chip${hit ? ' is-match' : ''}">${esc(item)}</span>`;
    }).join('');
    return `<article class="skill-card">
      <div class="skill-card-head">
        <h3>${esc(pillar.title)}</h3>
        <span class="eco-badge ${BADGE_CLASS[pillar.accent] || 'badge-blue'}">${pillar.items.length}</span>
      </div>
      <div class="skill-chips">${chips}</div>
      <div class="skill-card-foot">
        <span class="mono-dim">MDE Reference</span>
        <a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(baseUrl + pillar.refPath)}">${esc(pillar.refLabel)} ↗</a>
      </div>
    </article>`;
  }).filter(Boolean).join('');
  grid.innerHTML = html || '<p class="section-desc">No matching skills. Clear the filter to view all 6 pillars.</p>';
}
renderSkills();
if (el('skillFilter')) {
  el('skillFilter').oninput = e => renderSkills(e.target.value);
}

if (el('ecosystemGrid') && profile.ecosystem) {
  el('ecosystemGrid').innerHTML = profile.ecosystem.map(item => `<a class="eco-card" target="_blank" rel="noopener noreferrer" href="${esc(item.url)}">
    <div class="eco-head">
      <h3>${esc(item.title)}</h3>
      <span class="eco-badge ${BADGE_CLASS[item.accent] || 'badge-blue'}">${esc(item.badge)}</span>
    </div>
    <p>${esc(item.description)}</p>
    <span class="eco-link">Open reference ↗</span>
  </a>`).join('');
}

/* ── 5. Case Studies Filter Deck & Modal ── */
const categories = ['All', 'Data engineering', 'DataOps', 'Analytics', 'AI'];
const groups = [1, 1, 2, 1, 2, 3, 4, 2];
let group = 0, showAll = false;

function tabs(id, options, current, click) {
  el(id).innerHTML = options.map((v, i) => `<button type="button" aria-pressed="${current === i}">${esc(v)}</button>`).join('');
  Array.from(el(id).children).forEach((b, i) => { b.onclick = () => click(i); });
}

function icon(i) {
  const color = ['#3b82f6', '#06b6d4', '#10b981'][i % 3];
  const shapes = [
    Array.from({ length: 3 }, (_, j) => `<path d="M40 ${28 + j * 19} L104 ${6 + j * 19} l64 22 -64 22 Z" fill="var(--surface-1)" stroke="${color}" stroke-width="2"/>`).reverse().join(''),
    [19, 31, 48, 23, 69, 42, 30, 24, 15].map((v, j) => `<rect x="${24 + j * 19}" y="${78 - v}" width="11" height="${v}" rx="2" fill="${color}" opacity="${j === 4 ? 1 : .5}"/>`).join(''),
    '<path d="M20 44H183M78 44L108 17H157" stroke="' + color + '" fill="none" stroke-width="2"/>' + [[23, 44], [78, 44], [130, 44], [183, 44], [157, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--surface-1)" stroke="${color}" stroke-width="3"/>`).join('')
  ];
  return `<svg viewBox="0 0 300 90" aria-hidden="true">${shapes[i % 3]}<text x="292" y="48" fill="var(--muted-foreground)" text-anchor="end" font-family="ui-monospace,monospace" font-size="13">0${i + 1} / 08</text></svg>`;
}

function cards() {
  tabs('filters', categories, group, i => { group = i; showAll = false; cards(); });
  const indexes = cases.map((_, i) => i).filter(i => !group || groups[i] === group);
  el('cards').innerHTML = indexes.slice(0, showAll ? indexes.length : 3).map(i => {
    const [cat, title, tech, result, problem] = cases[i];
    return `<button type="button" class="card" data-i="${i}">${icon(i)}<small>${esc(cat.toUpperCase())}</small><h3>${esc(title)}</h3><p>${esc(problem)}</p><strong>${esc(result)}</strong><div class="stack">${esc(tech)}</div><span class="card-cta">View case study ↗</span></button>`;
  }).join('');
  el('more').hidden = indexes.length <= 3;
  el('more').textContent = showAll ? 'Show featured projects ↑' : 'Show all ' + indexes.length + ' projects ↓';
  document.querySelectorAll('.card').forEach(b => { b.onclick = () => study(+b.dataset.i); });
}
el('more').onclick = () => { showAll = !showAll; cards(); };

document.querySelectorAll('[data-jump-group]').forEach(tile => {
  tile.addEventListener('click', () => {
    group = Number(tile.dataset.jumpGroup) || 0;
    showAll = true;
    cards();
  });
});

function study(i) {
  const [cat, title, tech, result, problem, flow, choice, test, limit] = cases[i];
  el('study').innerHTML = `<small class="section-kicker">${esc(cat.toUpperCase())} · ${esc(tech)}</small><h2 id="caseTitle">${esc(title)}</h2><p>${esc(problem)}</p><div class="flow">${flow.split('|').map((v, j) => '<div><span>0' + (j + 1) + '</span>' + esc(v) + '</div>').join('')}</div><h3>Design decision</h3><p>${esc(choice)}</p><h3>${esc(result)}</h3><p>${esc(test)}</p><small class="section-kicker">OUTPUT FROM THE LOCAL RUN</small><pre></pre><h3>What remains to validate</h3><p>${esc(limit)}</p><details><summary>Inspect the Python fixtures</summary><pre></pre></details>`;
  const pre = el('study').querySelectorAll('pre');
  pre[0].textContent = JSON.stringify(results[i]);
  pre[1].textContent = data.code;
  const dlg = el('detail');
  dlg.scrollTop = 0;
  dlg.showModal();
}
el('close').onclick = () => el('detail').close();

function addLightDismissFallback(dlg) {
  if (!dlg) return;
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  }
}
addLightDismissFallback(el('detail'));
addLightDismissFallback(el('cmdk'));

/* ── 6. Interactive Spark & FinOps Sizing Lab ── */
const models = [
  [['Tasks', 3200], ['Workers', 25], ['Slots per worker', 8], ['Seconds per wave', 6]],
  [['Shuffle volume (GB)', 800], ['Target size (MB)', 250]],
  [['Hourly cost', 125], ['Minutes per run', 42], ['Runs per month', 30], ['Failed runs', 2]]
];

function calculate(i, v) {
  if (v.some((n, j) => !Number.isFinite(n) || n > 1e9 || n <= 0 && !(i === 2 && j === 3 && n === 0) || ((i === 0 && j < 3 || i === 2 && j >= 2) && !Number.isInteger(n)))) {
    return ['Check inputs', 'Use positive values and whole counts. Failed runs may be zero.'];
  }
  const [a, b, c, d] = v;
  if (i === 0) {
    const slots = b * c, waves = Math.ceil(a / slots);
    return [waves + ' waves', slots + ' slots for ' + a + ' tasks. ' + waves + ' × ' + d + ' seconds = ' + (waves * d).toFixed(1) + ' seconds at equal task duration. Excludes skew and startup.'];
  }
  if (i === 1) {
    const n = Math.ceil(a * 1000 / b);
    return [n.toLocaleString('en-US') + ' partitions', a + ' GB × 1,000 ÷ ' + b + ' MB, rounded up. Check final task sizes and spill after adaptive execution.'];
  }
  if (d >= c) return ['No successful runs', 'Failed runs must be fewer than total runs to calculate a unit cost.'];
  return [(a * b * c / 60 / (c - d)).toFixed(2) + ' per delivery', (a * b * c / 60).toFixed(2) + ' total cost units across ' + c + ' billed runs, divided by ' + (c - d) + ' successful deliveries. Assumes equal run duration.'];
}

function model(i) {
  tabs('models', ['Cluster sizing', 'Shuffle', 'Run cost'], i, model);
  el('fields').innerHTML = models[i].map(([l, v]) => `<label>${l}<input type="number" min="0" step="any" value="${v}"></label>`).join('');
  function update() {
    const [r, t] = calculate(i, Array.from(el('fields').querySelectorAll('input'), n => n.value === '' ? NaN : Number(n.value)));
    el('answer').innerHTML = '<small>PLANNING ESTIMATE</small><strong>' + r + '</strong><p>' + t + '</p>';
  }
  el('fields').oninput = update;
  update();
}

/* ── 7. Production Troubleshooting Scenarios ── */
let expanded = false;
el('category').innerHTML += Array.from(new Set(incidents.map(r => r[0])), v => '<option>' + esc(v) + '</option>').join('');

function filter() {
  const q = el('search').value.toLowerCase().trim();
  const catVal = el('category').value;
  const items = incidents.filter(r => (!catVal || r[0] === catVal) && r.join(' ').toLowerCase().includes(q));
  el('list').innerHTML = items.slice(0, expanded ? items.length : 5).map(([cat, s, ck, ans]) =>
    `<details><summary><small>${esc(cat)}</small>${esc(s)}</summary><p>${esc(ck)}</p><p>${esc(ans)}</p></details>`
  ).join('') || '<p class="section-desc">No matches. Try a shorter keyword or clear the technology filter.</p>';
  el('expand').hidden = items.length <= 5;
  el('expand').textContent = expanded ? 'Show fewer' : 'Show all ' + items.length + ' scenarios';
}
el('category').onchange = el('search').oninput = () => { expanded = false; filter(); };
el('expand').onclick = () => { expanded = !expanded; filter(); };

/* ── 8. Career History, Credentials, Role Résumés & Local JD Matcher ── */
el('jobs').innerHTML = profile.history.map(([org, date, title, s]) =>
  `<div class="job"><small>${esc(date)}</small><div><h3>${esc(org)}</h3><b>${esc(title)}</b><p>${esc(s)}</p></div></div>`
).join('');

if (el('credentialsGrid') && profile.certifications) {
  el('credentialsGrid').innerHTML = profile.certifications.map(([name, code]) =>
    `<div class="cred-card"><span class="cred-code">${esc(code)}</span><strong>${esc(name)}</strong><span class="mono-dim">Microsoft Verified</span></div>`
  ).join('');
}
if (el('educationRow') && profile.education) {
  const edu = profile.education;
  const langs = (profile.languages || []).join(' · ');
  el('educationRow').innerHTML =
    `<div><small class="section-kicker">EDUCATION</small><h3>${esc(edu.qualification)}</h3><p>${esc(edu.organization)} · ${esc(edu.location)} · ${esc(edu.dates)}</p></div>` +
    (langs ? `<div class="edu-langs"><small class="section-kicker">LANGUAGES</small><p>${esc(langs)}</p></div>` : '');
}

el('roles').innerHTML = profile.roles.map(([id, title], i) => `<option value="${i}">${esc(title)}</option>`).join('');

const ROLE_GROUPS = [
  { label: 'Overview & Core Engineering', ids: ['general', 'senior-data-engineer', 'data-platform-engineer'] },
  { label: 'Lakehouse, Cloud & AI Data', ids: ['databricks-engineer', 'azure-data-engineer', 'ai-data-engineer'] },
  { label: 'Architecture, DataOps & BI', ids: ['data-architect', 'devops-engineer', 'analytics-engineer'] }
];

if (el('allResumes')) {
  const byId = new Map(profile.roles.map((r, idx) => [r[0], { r, idx }]));
  const used = new Set();
  const groupedHtml = ROLE_GROUPS.map(g => {
    const cardsHtml = g.ids.map(id => {
      const entry = byId.get(id);
      if (!entry) return '';
      used.add(id);
      const [slug, title, s] = entry.r;
      return `<a class="resume-card" href="resume/${esc(slug)}.pdf">` +
        `<div class="resume-card-top"><strong>${esc(title)}</strong><span class="resume-badge">PDF</span></div>` +
        `<small>${esc(s)}</small></a>`;
    }).filter(Boolean).join('');
    if (!cardsHtml) return '';
    return `<div class="resume-group"><div class="resume-group-title">${esc(g.label)}</div><div class="resume-group-grid">${cardsHtml}</div></div>`;
  }).join('');
  const leftovers = profile.roles.filter(([id]) => !used.has(id)).map(([slug, title, s]) =>
    `<a class="resume-card" href="resume/${esc(slug)}.pdf">` +
    `<div class="resume-card-top"><strong>${esc(title)}</strong><span class="resume-badge">PDF</span></div>` +
    `<small>${esc(s)}</small></a>`
  ).join('');
  el('allResumes').innerHTML = groupedHtml + (leftovers ? `<div class="resume-group"><div class="resume-group-title">Additional Editions</div><div class="resume-group-grid">${leftovers}</div></div>` : '');
}

function role() {
  const [id, title, s, i] = profile.roles[+el('roles').value || 0];
  el('brief').innerHTML = `<h3>${esc(title)}</h3><p>${esc(s)}</p><div class="buttons"><a class="primary" href="resume/${esc(id)}.pdf">Open PDF</a><button id="related" type="button" class="outline">${esc(cases[i][1])}</button></div>`;
  el('related').onclick = () => study(i);
}
el('roles').onchange = role;

if (el('heroMatcherLink')) {
  el('heroMatcherLink').addEventListener('click', () => {
    const m = el('matcher');
    if (m) m.open = true;
    setTimeout(() => { if (el('description')) el('description').focus(); }, 180);
  });
}

el('links').innerHTML = [
  ['LinkedIn', 'linkedin'],
  ['GitHub', 'github'],
  ['Modern Data Engineer', 'writing'],
  ['Résumé Hub', 'siteUrl']
].map(([title, k]) => '<a class="outline" target="_blank" rel="noopener noreferrer" href="' + esc(profile[k] + (k === 'siteUrl' ? 'resume/' : '')) + '">' + esc(title) + ' ↗</a>').join('');

cards();
model(0);
filter();
role();

el('match').onclick = () => {
  const terms = s => s.toLowerCase().match(/[a-z0-9]+/g) || [];
  const request = new Set(terms(el('description').value));
  const stop = 'a an the and for of in to on data engineer engineering with at'.split(' ');
  const scored = profile.roles.map(([id, t, focus], i) => ({
    t, i,
    words: [...new Set(terms(t + ' ' + focus + ' ' + data.focus[i][0]))].filter(w => request.has(w) && w.length > 1 && !stop.includes(w))
  })).sort((a, b) => b.words.length - a.words.length);
  const hits = scored.filter(r => r.words.length);
  if (hits.length) { el('roles').value = String(hits[0].i); role(); }
  el('matches').textContent = hits.slice(0, 3).map(r => r.t + ' — ' + r.words.join(', ')).join(' • ') || 'No specific terms matched. Choose a role above.';
};
el('clear').onclick = () => { el('description').value = ''; el('matches').textContent = ''; el('roles').value = '0'; role(); };
el('trials').textContent = data.trials;

/* ── 9. Global Command Palette (⌘K / Ctrl+K) & Keyboard Shortcuts ── */
const cmdk = el('cmdk');
const cmdkInput = el('cmdkInput');
const cmdkResults = el('cmdkResults');

const searchIndex = [
  ...cases.map((c, i) => ({ kind: 'Case study', title: c[1], sub: c[0] + ' · ' + c[2], run: () => study(i) })),
  ...profile.roles.map((r, i) => ({
    kind: 'Résumé PDF',
    title: r[1],
    sub: r[2],
    run: () => { el('roles').value = String(i); role(); location.hash = '#resume'; }
  })),
  ...incidents.map(r => ({
    kind: 'Incident · ' + r[0],
    title: r[1],
    sub: r[2],
    run: () => { el('category').value = r[0]; el('search').value = r[1]; expanded = true; filter(); location.hash = '#operations'; }
  })),
  ...(profile.skills || []).map(p => ({
    kind: 'Skills',
    title: p.title,
    sub: p.items.join(' · '),
    run: () => { if (el('skillFilter')) { el('skillFilter').value = p.title.split(' ')[0]; renderSkills(el('skillFilter').value); } location.hash = '#skills'; }
  })),
  ...(profile.certifications || []).map(([name, code]) => ({
    kind: 'Certification',
    title: code + ' — ' + name,
    sub: 'Microsoft verified credential',
    run: () => { location.hash = '#credentials'; }
  })),
  ...(profile.ecosystem || []).map(e => ({
    kind: 'Ecosystem',
    title: e.title,
    sub: e.badge + ' · ' + e.url,
    run: () => window.open(e.url, '_blank', 'noopener,noreferrer')
  }))
];

function renderCmdk(q = '') {
  if (!cmdkResults) return;
  const term = q.trim().toLowerCase();
  const hits = searchIndex.filter(it => !term || (it.title + ' ' + it.sub + ' ' + it.kind).toLowerCase().includes(term)).slice(0, 14);
  cmdkResults.innerHTML = hits.map((it, idx) =>
    `<button type="button" class="cmdk-item" data-idx="${idx}" role="option"><div><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></div><span class="nav-pill">${esc(it.kind)}</span></button>`
  ).join('') || '<p class="section-desc" style="padding:12px">No matching items in workspace.</p>';
  cmdkResults.querySelectorAll('.cmdk-item').forEach(btn => {
    btn.onclick = () => {
      cmdk.close();
      hits[+btn.dataset.idx].run();
    };
  });
}

function openCmdk() {
  if (!cmdk) return;
  cmdkInput.value = '';
  renderCmdk('');
  cmdk.showModal();
  cmdkInput.focus();
}

['cmdkBtn', 'mobileCmdkBtn', 'heroCmdkBtn'].forEach(id => {
  if (el(id)) el(id).onclick = openCmdk;
});
if (el('cmdkClose')) el('cmdkClose').onclick = () => cmdk.close();
if (cmdkInput) cmdkInput.oninput = e => renderCmdk(e.target.value);

window.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdk && cmdk.open) cmdk.close(); else openCmdk();
  } else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
    e.preventDefault();
    if (el('search')) { el('search').focus(); el('search').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
});

/* ── 10. Scroll Progress, Back to Top & Active Nav ── */
const progressBar = el('scrollProgress');
const backToTop = el('backToTop');
const navSections = ['top', 'resume', 'career', 'skills', 'work', 'lab', 'operations', 'credentials', 'ecosystem'];

function onScroll() {
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
  if (progressBar) progressBar.style.width = pct.toFixed(1) + '%';
  if (backToTop) backToTop.hidden = window.scrollY < 420;

  let active = 'top';
  for (const id of navSections) {
    const sec = el(id);
    if (sec && sec.getBoundingClientRect().top <= 130) active = id;
  }
  document.querySelectorAll('.sidebar .nav-link[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === active);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
if (backToTop) backToTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
