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
  ['experience/', 'Experience'], ['roles/', 'Tracks'], ['projects/', 'Projects'],
  ['blog/', 'Writing'], ['search/', 'Search'],
];

const collections = {
  roles: 'Career tracks', recruiter: 'Recruiter kit', 'case-studies': 'Case studies', resume: 'Résumés', blog: 'Writing', 'engineering-lab': 'Engineering lab',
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
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="bar wrap">
    <a class="brand" href="${root}" ${current('')}><span aria-hidden="true">${html(profile.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join(''))}</span>${html(profile.name)}</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" hidden>Menu</button>
    <nav aria-label="Main" id="main-nav" class="main-nav">${nav.map(([target, name]) => link(root + target, name, current(target))).join('')}</nav>
    <div class="bar-actions">${link(root + 'resume/', 'Résumé', `class="nav-resume" ${current('resume/')}`)}<button class="theme-toggle" type="button" aria-label="Switch to dark theme" hidden></button></div>
  </div>
</header>
<main class="wrap main" id="main">${breadcrumb}${body}</main>
<footer class="site-footer"><div class="wrap footer-content"><p><strong>${html(profile.name)}</strong><br>${html(profile.identity)}</p><nav aria-label="Footer">${link(root + 'skills/', 'Skills')}${link(root + 'case-studies/', 'Case studies')}${link(root + 'engineering-lab/', 'Engineering lab')}${link(root + 'match/', 'Job matcher')}${link(root + 'contact/', 'Contact')}${link(root + 'privacy/', 'Privacy')}${link(root + 'changelog/', 'Changelog')}${link(profile.github, 'GitHub')}${link(profile.linkedin, 'LinkedIn')}</nav></div></footer>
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
