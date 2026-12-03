export function html(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export const route = (section, id) => id ? `${section}/${id}/` : `${section}/`;
export const items = (values, tag = 'ul') => `<${tag}>${values.map((value) => `<li>${html(value)}</li>`).join('')}</${tag}>`;
export const link = (url, text, attributes = '') => `<a href="${html(url)}" ${attributes}>${html(text)}</a>`;
export const newTab = 'target="_blank" rel="noopener"';
export const tags = (values) => `<ul class="tags">${values.map((value) => `<li>${html(value)}</li>`).join('')}</ul>`;
export const header = (title, intro) => `<div class="page-intro"><h1>${html(title)}</h1><p>${html(intro)}</p></div>`;
export const section = (title, content, classes = '') => `<section class="section ${classes}"><h2>${html(title)}</h2>${content}</section>`;

const nav = [
  ['', 'Workspace'],
  ['resume/', 'Résumés (9)'],
  ['experience/', 'Experience'],
  ['roles/', 'Tracks'],
  ['skills/', 'Skills'],
  ['match/', 'Job Matcher'],
  ['recruiter/', 'Recruiter Kit'],
  ['blog/', 'Writing'],
  ['search/', 'Search'],
  ['contact/', 'Contact'],
];

const resumeQuickLinks = [
  ['resume/general/', 'General Résumé'],
  ['resume/data-architect/', 'Technical Data Architect'],
  ['resume/senior-data-engineer/', 'Senior Data Engineer'],
  ['resume/analytics-engineer/', 'Analytics / Fabric'],
  ['resume/ai-data-engineer/', 'AI Data Engineer'],
  ['resume/azure-data-engineer/', 'Azure Data Engineer'],
  ['resume/databricks-engineer/', 'Databricks Engineer'],
  ['resume/data-platform-engineer/', 'Data Platform Engineer'],
  ['resume/devops-engineer/', 'DevOps / DataOps'],
];

const collections = {
  roles: 'Career tracks', recruiter: 'Recruiter kit', resume: 'Résumés', blog: 'Writing',
};

export const contentPolicy = "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'self'";

export function layout({ profile, canonical, path, title, description, body, accent = 'indigo', app = true,
  article, module, noIndex = false, absoluteLinks = false }) {
  const root = absoluteLinks ? canonical : '../'.repeat(path.split('/').length - 1) || './';
  const current = (target) => path === target ? 'aria-current="page"' : '';
  const safeTitle = html(`${title} | ${profile.name}`);
  const social = new URL('social.png', canonical);
  const pageUrl = new URL(path, canonical).href;
  const [collection, slug] = path.split('/');
  const group = slug && collections[collection];
  const crumbs = group ? [['Home', ''], [group, collection + '/'], [title, path]] : [];
  const breadcrumb = crumbs.length ? '<nav aria-label="Breadcrumb" class="breadcrumb"><ol>'
    + crumbs.map(([name, target], index) => '<li>' + (index === crumbs.length - 1
      ? '<span aria-current="page">' + html(name) + '</span>' : link(root + target, name)) + '</li>').join('') + '</ol></nav>' : '';
  const person = { '@type': 'Person', name: profile.name, url: canonical, sameAs: [profile.github, profile.linkedin] };
  const graph = [];
  if (!path) graph.push(
    { '@type': 'ProfilePage', url: canonical, mainEntity: person },
    { '@type': 'WebSite', name: profile.name + ' engineering portfolio', url: canonical },
  );
  if (crumbs.length) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, target], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: new URL(target, canonical).href,
  })) });
  if (article) graph.push({ '@type': 'TechArticle', headline: title, description, author: person,
    dateModified: article.reviewed, articleSection: article.category, mainEntityOfPage: pageUrl });
  const structuredData = graph.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') : '';
  const initials = html(profile.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join(''));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="${contentPolicy}">
${noIndex ? '<meta name="robots" content="noindex">' : ''}
<meta name="referrer" content="no-referrer">
<title>${safeTitle}</title>
<meta name="description" content="${html(description)}">
<link rel="canonical" href="${html(new URL(path, canonical).href)}">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="${html(description)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:url" content="${html(new URL(path, canonical).href)}">
<meta property="og:image" content="${html(social.href)}">
<meta property="og:image:alt" content="${html(`${profile.name}, ${profile.identity}`)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="Portfolio writing" href="${root}rss.xml">
<link rel="stylesheet" href="${root}style.css">
<link rel="icon" href="${root}mark.png" type="image/png">
${app ? `<script src="${root}app.js" type="module"></script>` : ''}
${module ? `<script src="${root + module}" type="module"></script>` : ''}
${structuredData ? `<script type="application/ld+json">${structuredData}</script>` : ''}
</head>
<body class="accent-${accent}" data-root="${root}">
<div class="aurora-bg" aria-hidden="true"><div class="aurora-orb aurora-orb-1"></div><div class="aurora-orb aurora-orb-2"></div><div class="aurora-orb aurora-orb-3"></div></div>
<a class="skip" href="#main">Skip to content</a>
<div class="app-shell">
<aside class="sidebar" aria-label="Workspace sidebar">
  <div class="sidebar-top">
    <a class="brand" href="${root}" ${current('')}><span aria-hidden="true">${initials}</span><div><strong>${html(profile.name)}</strong><small>Career &amp; Résumé Hub</small></div></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button>
  </div>
  <nav aria-label="Main" id="main-nav" class="main-nav">
    <p class="nav-group-label">Navigation</p>
    <div class="nav-group">${nav.map(([target, name]) => link(root + target, name, current(target))).join('')}</div>
    <p class="nav-group-label">9 Résumé Editions</p>
    <div class="nav-group nav-group-editions">${resumeQuickLinks.map(([target, name]) => link(root + target, name, current(target))).join('')}</div>
  </nav>
</aside>
<div class="workspace">
<header class="site-header">
  <div class="bar wrap">
    <div class="topbar-meta"><span class="status-dot" aria-hidden="true"></span><span>Data, Cloud &amp; AI Engineering · 9 Résumé Editions</span></div>
    <div class="bar-actions">${link(root + 'search/', 'Search', 'class="quiet"')}${link(root + 'resume/', 'Résumé', `class="nav-resume" ${current('resume/')}`)}<button class="theme-toggle" type="button" aria-label="Switch to dark theme" hidden></button></div>
  </div>
</header>
<main class="wrap main" id="main">${breadcrumb}${body}</main>
<footer class="site-footer"><div class="wrap footer-content"><p><strong>${html(profile.name)}</strong><br>${html(profile.identity)}</p><nav aria-label="Footer">${link(root + 'resume/', 'Résumés')}${link(root + 'skills/', 'Skills')}${link(root + 'match/', 'Job matcher')}${link(root + 'recruiter/', 'Recruiter kit')}${link(root + 'contact/', 'Contact')}${link(root + 'privacy/', 'Privacy')}${link(root + 'changelog/', 'Changelog')}${link(profile.github, 'GitHub')}${link(profile.linkedin, 'LinkedIn')}</nav></div></footer>
</div>
</div>
</body>
</html>
`;
}

export function card(title, url, description, label, footer = '', attributes = '', linkAttributes = '') {
  return `<article class="card" ${attributes}>${label ? `<p class="card-label">${html(label)}</p>` : ''}<h3>${link(url, title, linkAttributes)}</h3><p>${html(description)}</p>${footer}</article>`;
}

export function resumeFilename(id, extension) {
  return 'Santosh-Jammi-' + id + '.' + extension;
}

export function resumeFormats(root, id) {
  const base = root + route('resume', id);
  return `<ul class="download-links">
    <li>${link(base + 'resume.pdf', 'Open PDF', newTab)}</li>
    <li>${link(base + 'resume.docx', 'Download DOCX', `download="${resumeFilename(id, 'docx')}"`)}</li>
    <li>${link(base + 'resume.txt', 'Open plain text', newTab)}</li>
    <li>${link(base + 'resume.md', 'Download Markdown', 'download')}</li>
    <li>${link(base + 'resume.json', 'Download JSON', 'download')}</li>
  </ul>`;
}

export function copyBlock(value, label) {
  return `<div class="copy-block"><p>${html(value)}</p><button type="button" data-copy="${html(value)}" class="quiet" aria-label="${html(label)}">Copy</button></div>`;
}

export function diagram(steps) {
  return `<ol class="diagram" aria-label="Architecture flow">${steps.map((step) => `<li>${html(step)}</li>`).join('')}</ol>`;
}

export function controls(label, fields) {
  return `<form class="filters" role="search" aria-label="${html(label)}"><label>${html(label)}<input name="query" type="search" placeholder="Search by name or technology"></label>${fields}<button type="reset" class="quiet">Clear</button></form><p class="filter-status" role="status"></p>`;
}

export function select(name, label, choices) {
  return `<label>${html(label)}<select name="${html(name)}"><option value="">All</option>${choices.map(([value, text]) => `<option value="${html(value)}">${html(text)}</option>`).join('')}</select></label>`;
}
