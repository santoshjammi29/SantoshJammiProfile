import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadContent, publicContent, roleOrder } from './content.js';
import { engineeringLabs } from '../src/labs/catalogue.js';
import { knowledgePages } from './knowledge.js';
import { resumeMarkdown, resumeText, resumeVariants } from './resumes.js';

const build = () => {
  const result = spawnSync(process.execPath, ['build-public-resume.js'], { stdio: 'inherit' });
  assert.equal(result.status, 0, 'Site build failed');
};
const root = resolve('dist');
const files = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const file = join(directory, entry.name);
  assert.ok(!entry.isSymbolicLink(), `Symbolic link in ${file}`);
  return entry.isDirectory() ? files(file) : [file];
});
const digest = () => Object.fromEntries(files(root).map((path) => [path, createHash('sha256').update(readFileSync(path)).digest('hex')]));

build();
const initial = digest();
build();
assert.deepEqual(digest(), initial, 'Build must be byte-reproducible in the current environment');

const data = publicContent(loadContent());
const expected = new Set(['index.html', 'app.js', 'matcher.js', 'matcher-data.json', 'style.css', 'social.png', 'mark.png',
  '.nojekyll', 'robots.txt', 'sitemap.xml', 'rss.xml', '_headers', '404.html', 'resume.pdf', 'Santosh_Jammi_CV.docx', 'public-resume/index.html',
  'public-resume/resume.pdf', 'public-resume/Santosh_Jammi_CV.docx', 'labs/test_labs.py', 'labs/LICENSE', 'labs/local_benchmark.py']);
const main = ['experience', 'engineering-lab', 'privacy', 'changelog', 'roles', 'projects', 'skills', 'case-studies', 'resume', 'blog', 'contact', 'recruiter', 'search', 'match'];
for (const name of main) expected.add(`${name}/index.html`);
for (const module of ['ai-analytics', 'browser', 'catalogue', 'data', 'ops', 'shared', 'spark']) expected.add('labs/' + module + '.js');
for (const { id } of engineeringLabs) expected.add('engineering-lab/' + id + '/index.html');
expected.add('engineering-lab/cdc-replay/index.html');
for (const article of knowledgePages()) expected.add(article.path + 'index.html');
for (const id of roleOrder) {
  expected.add(`roles/${id}/index.html`);
  expected.add(`recruiter/${id}/index.html`);
}
for (const project of data.projects) {
  expected.add(`case-studies/${project.id}/index.html`);
  if (project.source) expected.add(`labs/${project.source}`);
  if (project.benchmark) expected.add(`labs/${project.benchmark}`);
}
for (const variant of resumeVariants(data)) {
  for (const name of ['index.html', 'resume.docx', 'resume.pdf', 'resume.txt', 'resume.md', 'resume.json']) expected.add(`resume/${variant.id}/${name}`);
  assert.equal(readFileSync(join(root, 'resume', variant.id, 'resume.txt'), 'utf8'), resumeText(variant));
  assert.equal(readFileSync(join(root, 'resume', variant.id, 'resume.md'), 'utf8'), resumeMarkdown(variant));
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'resume', variant.id, 'resume.json'), 'utf8')), variant);
}
assert.deepEqual(new Set(files(root).map((file) => file.slice(root.length + 1))), expected, 'Unexpected public paths');

const rss = readFileSync(join(root, 'rss.xml'), 'utf8');
assert.equal((rss.match(/<item>/g) ?? []).length, knowledgePages().length);
assert.match(readFileSync(join(root, '_headers'), 'utf8'), /frame-ancestors 'none'/);
assert.doesNotMatch(readFileSync(join(root, 'sitemap.xml'), 'utf8'), /404\.html/);

const titles = new Set();
for (const file of files(root).filter((item) => /\.(?:html|js|json|txt|md|xml|css|py)$/.test(item))) {
  const text = readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /mailto:|tel:\+|\+91[ ()\d-]{8,}|%40gmail\.com|panel-companies|compensation reality check|private\/repository-registry/i, file);
  if (extname(file) !== '.html') continue;
  const title = text.match(/<title>(.+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate page title in ${file}`);
  titles.add(title);
  assert.equal((text.match(/<h1(?:>|\s)/g) ?? []).length, 1, `Expected one h1 in ${file}`);
  assert.match(text, /name="description" content="[^"]+"/);
  assert.match(text, /rel="canonical" href="https:\/\//);
  if (file.endsWith('404.html')) assert.match(text, /name="robots" content="noindex"/);
  for (const [, json] of text.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    const graph = JSON.parse(json)['@graph'];
    assert.ok(graph.length && graph.every((item) => item['@type']));
  }
  assert.match(text, /property="og:image" content="https:\/\//);
  assert.doesNotMatch(text, /\son[a-z]+\s*=|javascript:|<iframe|<form[^>]+action=/i);
  for (const [, target] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (target.startsWith('#') || target.startsWith('https://')) continue;
    assert.ok(!target.startsWith('/') && !target.includes(':'), `Unexpected URL ${target} in ${file}`);
    const path = resolve(dirname(file), target.split(/[?#]/)[0]);
    assert.ok(path === root || path.startsWith(root + sep), `Link outside public tree in ${file}`);
    assert.ok(existsSync(path) && (statSync(path).isFile() || existsSync(join(path, 'index.html'))), `Broken ${target} in ${file}`);
  }
}
for (const dir of ['docs', 'docs/adr', '.']) {
  for (const entry of readdirSync(dir).filter((file) => file.endsWith('.md'))) {
    const file = join(dir, entry);
    const text = readFileSync(file, 'utf8');
    assert.match(text, /^# .+\n/, `Markdown needs a top-level title in ${file}`);
    assert.doesNotMatch(text, /[ \t]+$/m, `Markdown trailing whitespace in ${file}`);
    assert.equal((text.match(/^\s*```/gm) ?? []).length % 2, 0, `Unclosed fenced block in ${file}`);
  }
}
console.log(`Verified ${expected.size} allowlisted files, ${titles.size} page titles, internal links, and artifact determinism.`);
