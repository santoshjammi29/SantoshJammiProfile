import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent, publicContent, repoFile, siteUrl } from './scripts/content.js';
import { pages } from './scripts/pages.js';
import { resumeMarkdown, resumeText, resumeVariants } from './scripts/resumes.js';
import { contentPolicy, header, html, layout, link, newTab } from './scripts/templates.js';

const data = publicContent(loadContent());
const canonical = siteUrl(process.env.SITE_URL ?? data.profile.siteUrl);
const variants = resumeVariants(data);
const recruiter = JSON.parse(readFileSync(repoFile('content/recruiter.json'), 'utf8'));
const records = pages(data, variants, recruiter);
const root = fileURLToPath(repoFile(''));
const output = join(root, 'dist');
const stage = mkdtempSync(join(root, '.portfolio-build-'));
const next = join(stage, 'site');
const previous = join(stage, 'previous');
mkdirSync(next);

function write(path, content) {
  const target = join(next, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function copy(source, path = source) {
  const destination = join(next, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(repoFile(source), destination);
}

function legacyRésumé() {
  const path = 'public-resume/';
  const markup = header('Public résumé', 'Choose a role-specific résumé or open the general version.')
    + `<div class="hero-actions">${link('../resume/general/', 'View general résumé', `class="button primary" ${newTab}`)}${link('../resume/', 'Browse all résumés', 'class="button secondary"')}</div>`;
  const alias = layout({ profile: data.profile, canonical, path, title: 'Public résumé', description: 'Find the sanitized general résumé and role variants.', body: markup })
    .replace('<head>', '<head>\n<meta name="robots" content="noindex">')
    .replace(`href="${html(new URL(path, canonical).href)}"`, `href="${html(new URL('resume/general/', canonical).href)}"`);
  write(path + 'index.html', alias);
}

try {
  for (const record of records) write(record.path + 'index.html', layout({ profile: data.profile, canonical, ...record }));
  const matcher = {
    roles: data.roles.map(({ id, name, interview }) => ({
      id, name, interview: interview.map(({ question }) => question),
      highlights: data.resume.variants[id].priorities.map((key) => data.resume.highlights[key]),
    })),
    skills: data.skills.map(({ id, name, aliases, roles, evidence, projects }) => ({ id, name, aliases, roles, evidence, projects })),
    projects: data.projects.map(({ id, name, roles, evidence }) => ({ id, name, roles, evidence })),
  };
  write('matcher-data.json', JSON.stringify(matcher));
  for (const variant of variants) {
    const directory = `resume/${variant.id}/`;
    write(directory + 'resume.txt', resumeText(variant));
    write(directory + 'resume.md', resumeMarkdown(variant));
    write(directory + 'resume.json', JSON.stringify(variant, null, 2) + '\n');
  }
  const result = spawnSync(process.env.PORTFOLIO_PYTHON ?? 'python3', [
    fileURLToPath(repoFile('generate_cv.py')), '--output', join(next, 'resume'),
  ], { input: JSON.stringify({ profile: data.profile, variants }), encoding: 'utf8', maxBuffer: 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || result.error?.message || 'Résumé rendering failed.');
  legacyRésumé();
  for (const [alias, name] of [['resume.pdf', 'resume.pdf'], ['Santosh_Jammi_CV.docx', 'resume.docx']]) {
    copyFileSync(join(next, 'resume/general', name), join(next, alias));
    copyFileSync(join(next, 'resume/general', name), join(next, 'public-resume', alias));
  }
  for (const file of ['app.js', 'style.css']) copy(file);
  copy('src/matcher.js', 'matcher.js');
  for (const file of ['ai-analytics.js', 'browser.js', 'catalogue.js', 'data.js', 'ops.js', 'shared.js', 'spark.js']) {
    copy('src/labs/' + file, 'labs/' + file);
  }
  const errorPage = header('Page not found', 'This page may have moved. Use search or return to the portfolio.')
    + '<p>' + link(new URL('search/', canonical).href, 'Search the portfolio') + '</p>';
  write('404.html', layout({ profile: data.profile, canonical, path: '404.html', title: 'Page not found',
    description: 'Find the portfolio page you were looking for.', body: errorPage, app: false, noIndex: true, absoluteLinks: true }));
  write('_headers', [
    '/*',
    '  Content-Security-Policy: ' + contentPolicy + "; frame-ancestors 'none'",
    '  Referrer-Policy: no-referrer',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    '',
  ].join('\n'));
  const rssItems = records.filter(({ article }) => article).map(({ path, title, description, article }) => {
    const url = html(new URL(path, canonical).href);
    return '<item><title>' + html(title) + '</title><link>' + url + '</link><guid>' + url + '</guid><description>'
      + html(description) + '</description><pubDate>' + new Date(article.reviewed).toUTCString() + '</pubDate></item>';
  });
  write('rss.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>'
    + html(data.profile.name + ' engineering articles') + '</title><link>' + html(new URL('blog/', canonical).href)
    + '</link><description>Reproducible engineering investigations</description><language>en</language>'
    + rssItems.join('') + '</channel></rss>\n');
  for (const { source, benchmark } of data.projects) {
    if (source) copy(`labs/${source}`);
    if (benchmark) copy(`labs/${benchmark}`);
  }
  copy('tests/test_labs.py', 'labs/test_labs.py');
  copy('labs/LICENSE');
  copy('labs/local_benchmark.py');
  write('.nojekyll', '');
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', canonical).href}\n`);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${records.map(({ path }) => `\n  <url><loc>${html(new URL(path, canonical).href)}</loc></url>`).join('')}\n</urlset>\n`);
  if (existsSync(output)) renameSync(output, previous);
  try {
    renameSync(next, output);
  } catch (error) {
    if (existsSync(previous)) renameSync(previous, output);
    throw error;
  }
  console.log(`Built ${records.length} pages and ${variants.length} résumé variants in dist/.`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
