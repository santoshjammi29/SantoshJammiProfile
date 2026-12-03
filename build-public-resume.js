import { engineeringLabs } from './src/labs/catalogue.js';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent, publicContent, repoFile, siteUrl } from './scripts/content.js';
import { resumePage, resumeRedirect } from './scripts/pages.js';
import { professionalResume, resumeText } from './scripts/resumes.js';
import { html } from './scripts/templates.js';

const data = publicContent(loadContent());
const canonical = new URL(siteUrl(process.env.SITE_URL ?? data.profile.siteUrl));
const resume = professionalResume(data);
const legacyPaths = [
  'experience/', 'privacy/', 'changelog/', 'engineering-lab/', 'engineering-lab/cdc-replay/',
  'blog/idempotent-cdc/', 'blog/dataops-artifact-identity/', 'blog/spark-join-evidence/', 'blog/retrieval-evaluation-controls/',
  ...engineeringLabs.map(({ id }) => `engineering-lab/${id}/`),
  'resume/', 'public-resume/', 'resume/general/', 'roles/', 'projects/', 'skills/',
  'case-studies/', 'blog/', 'contact/', 'recruiter/', 'search/', 'match/',
  ...data.roles.flatMap(({ id }) => [`resume/${id}/`, `roles/${id}/`, `recruiter/${id}/`]),
  ...data.projects.map(({ id }) => `case-studies/${id}/`),
];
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

try {
  write('index.html', resumePage(resume, canonical));
  write('resume.txt', resumeText(resume));
  const result = spawnSync(process.env.PORTFOLIO_PYTHON ?? 'python3', [
    fileURLToPath(repoFile('generate_cv.py')), '--output', next,
  ], { input: JSON.stringify(resume), encoding: 'utf8', maxBuffer: 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || result.error?.message || 'Résumé rendering failed.');

  for (const path of legacyPaths) write(path + 'index.html', resumeRedirect(path, canonical));
  for (const path of ['resume/', 'resume/general/', 'public-resume/']) {
    const aliases = [
      ['resume.pdf', 'resume.pdf'], ['Santosh_Jammi_CV.docx', 'resume.docx'], ['resume.txt', 'resume.txt'],
    ];
    for (const [name, alias] of aliases) copyFileSync(join(next, name), join(next, path, alias));
  }
  copyFileSync(join(next, 'Santosh_Jammi_CV.docx'), join(next, 'public-resume/Santosh_Jammi_CV.docx'));
  copy('style.css');
  write('.nojekyll', '');
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', canonical).href}\n`);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${html(canonical.href)}</loc></url></urlset>\n`);
  if (existsSync(output)) renameSync(output, previous);
  try {
    renameSync(next, output);
  } catch (error) {
    if (existsSync(previous)) renameSync(previous, output);
    throw error;
  }
  console.log('Built the résumé site and legacy redirects in dist/.');
} finally {
  rmSync(stage, { recursive: true, force: true });
}
