import { html } from './templates.js';

export function resumePage(resume, canonical) {
  const title = html(`${resume.name} | ${resume.headline}`);
  const description = html(resume.summary);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${html(canonical.href)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${html(new URL('social.png', canonical).href)}">
<link rel="icon" href="mark.png" type="image/png">
<link rel="stylesheet" href="style.css">
</head>
<body class="accent-indigo">
<main class="wrap main">
<article class="resume-sheet">
<div class="resume-heading">
<h1>${html(resume.name)}</h1>
<p class="resume-headline">${html(resume.headline)}</p>
<div class="download-links resume-contact">${resume.links.map((url) => `<a href="${html(url)}">${html(url)}</a>`).join('')}</div>
</div>
${resume.sections.map(([title, entries]) => `<section class="resume-section"><h2>${html(title)}</h2>
${entries.map(({ text, bullets }) => `<p>${bullets?.length ? `<strong>${html(text)}</strong>` : html(text)}</p>${
    bullets?.length ? `<ul>${bullets.map((bullet) => `<li>${html(bullet)}</li>`).join('')}</ul>` : ''
  }`).join('\n')}
</section>`).join('\n')}
</article>
<nav class="resume-tools" aria-label="Résumé formats"><ul class="download-links">
<li><a href="resume.pdf">Open PDF</a></li>
<li><a href="Santosh_Jammi_CV.docx" download>Download Word</a></li>
<li><a href="resume.txt">Open plain text</a></li>
</ul></nav>
</main>
</body>
</html>
`;
}

export function resumeRedirect(path, canonical) {
  const target = '../'.repeat(path.split('/').length - 1);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Santosh Jammi | Résumé</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${html(canonical.href)}">
</head>
<body><h1>Santosh Jammi</h1><p><a href="${target}">Open résumé</a></p></body>
</html>
`;
}
