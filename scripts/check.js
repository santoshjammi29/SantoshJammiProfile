import { engineeringLabs } from '../src/labs/catalogue.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadContent, publicContent } from './content.js';
import { professionalResume, resumeText } from './resumes.js';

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
const expected = new Set(['index.html', 'style.css', 'social.png', 'mark.png', '.nojekyll', 'robots.txt', 'sitemap.xml',
  'resume.pdf', 'Santosh_Jammi_CV.docx', 'resume.txt', 'public-resume/Santosh_Jammi_CV.docx']);
const redirects = new Set([
  'experience/', 'privacy/', 'changelog/', 'engineering-lab/', 'engineering-lab/cdc-replay/',
  'blog/idempotent-cdc/', 'blog/dataops-artifact-identity/', 'blog/spark-join-evidence/', 'blog/retrieval-evaluation-controls/',
  ...engineeringLabs.map(({ id }) => `engineering-lab/${id}/`),
  'resume/', 'public-resume/', 'resume/general/', 'roles/', 'projects/', 'skills/', 'case-studies/', 'blog/', 'contact/',
  'recruiter/', 'search/', 'match/', ...data.roles.flatMap(({ id }) => [`resume/${id}/`, `roles/${id}/`, `recruiter/${id}/`]),
  ...data.projects.map(({ id }) => `case-studies/${id}/`),
]);
for (const path of redirects) expected.add(path + 'index.html');
for (const path of ['resume/', 'resume/general/', 'public-resume/']) {
  for (const file of ['resume.pdf', 'resume.docx', 'resume.txt']) expected.add(path + file);
}
assert.deepEqual(new Set(files(root).map((file) => file.slice(root.length + 1))), expected, 'Unexpected public paths');
assert.equal(readFileSync(join(root, 'resume.txt'), 'utf8'), resumeText(professionalResume(data)));
assert.equal([...readFileSync(join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>/g)].length, 1);

for (const file of files(root).filter((item) => /\.(?:html|txt)$/.test(item))) {
  const text = readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /selected|source note|hands.on|\blabs?\b|mailto:|tel:\+|\+91[ ()\d-]{8,}|%40gmail\.com/i, file);
  if (extname(file) !== '.html') continue;
  assert.match(text, /<title>.+<\/title>/);
  assert.equal((text.match(/<h1(?:>|\s)/g) ?? []).length, 1, `Expected one h1 in ${file}`);
  assert.match(text, /rel="canonical" href="https:\/\//);
  if (file === join(root, 'index.html')) {
    assert.match(text, /name="description" content="[^"]+"/);
    assert.match(text, /property="og:image" content="https:\/\//);
  } else {
    const redirect = text.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];
    assert.ok(redirect && resolve(dirname(file), redirect) === root, `Wrong redirect in ${file}`);
    assert.match(text, /name="robots" content="noindex"/);
  }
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
console.log(`Verified ${expected.size} allowlisted files, ${redirects.size} legacy redirects, internal links, and artifact determinism.`);
