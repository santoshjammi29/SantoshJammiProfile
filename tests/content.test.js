import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadContent, publicContent, siteUrl, validateContent } from '../scripts/content.js';
import { professionalResume } from '../scripts/resumes.js';
import { analyze, skillPattern } from '../src/matcher.js';
import { html } from '../scripts/templates.js';

const content = loadContent();
const data = publicContent(content);

test('the résumé contains only professional material and a contact link', () => {
  const resume = professionalResume(data);
  assert.deepEqual(resume.sections.map(([name]) => name), [
    'Professional summary', 'Professional experience', 'Technical skills',
    'Microsoft certifications (self-reported)', 'Education',
  ]);
  assert.deepEqual(resume.links, [data.profile.linkedin]);
  assert.doesNotMatch(JSON.stringify(resume), /selected|source note|personal engineering|hands-on|\blabs?\b/i);
  assert.deepEqual(resume.sections[1][1][0].bullets, content.resume.highlights);
});

test('rejects schema failures, invalid references, and unsafe canonical URLs', () => {
  for (const invalid of [
    (copy) => { copy.roles.pop(); },
    (copy) => { copy.projects[0].roles.push('unknown'); },
    (copy) => { copy.roles[0].projects.push('unknown'); },
    (copy) => { copy.roles[0].groups.Programming.push('unknown'); },
    (copy) => { copy.skills[0].roles.bad = 'core'; },
    (copy) => { copy.roles[0].experience.push('unknown'); },
    (copy) => { copy.history.certifications[0].public = true; },
    (copy) => { copy.skills[0].evidence = 'unverified'; },
    (copy) => { copy.projects[0].source = 'missing.py'; },
    (copy) => { copy.resume.highlights.push(''); },
    (copy) => { copy.resume.certifications.push('unknown'); },
  ]) {
    const copy = structuredClone(content);
    invalid(copy);
    assert.throws(() => validateContent(copy));
  }
  assert.throws(() => siteUrl('https://user:pass@example.org/?secret=1'));
  assert.equal(siteUrl('https://example.org/project'), 'https://example.org/project/');
  assert.equal(html('<"&>'), '&lt;&quot;&amp;&gt;');
});

test('projection suppresses unverified titles, outcomes, credentials and private rows', () => {
  const copy = structuredClone(content);
  copy.history.experience[0].title = 'demo-private-title';
  copy.history.experience[0].highlights = ['demo-private-outcome'];
  copy.history.experience[1].public = false;
  const result = publicContent(validateContent(copy));
  const resume = professionalResume(result);
  const text = JSON.stringify(resume);
  const chronology = (entry) => entry.sections.find(([name]) => name === 'Professional experience')[1];
  assert.doesNotMatch(text, /demo-private|Larsen|FinOps Specialist/i);
  assert.match(text, /Senior Data Engineer — Tata Consultancy Services/);
  assert.match(text, /Microsoft certifications \(self-reported\)/);
  assert.equal(chronology(resume).length, 2);
  copy.history.experience[0].verification = 'verified';
  copy.history.experience[0].title = 'Verified test title';
  const verified = professionalResume(publicContent(validateContent(copy)));
  assert.match(chronology(verified)[0].text, /Verified test title/);
});

test('matches aliases and boundaries and preserves preferred versus required sections', () => {
  const output = analyze('Responsibilities:\nDesign cloud pipelines.\nRequired skills:\n5+ years with Python and CDC\nPreferred: ADF and Kubernetes\nSQLAlchemy is welcome', 'senior-data-engineer', data);
  assert.deepEqual(output.buckets.demonstrated.map(({ name }) => name), ['Python', 'CDC']);
  assert.ok(output.groups.platforms.some((line) => line.includes('Kubernetes')));
  assert.ok(output.groups.expectations.includes('Design cloud pipelines.'));
  assert.ok(output.groups.seniority[0].includes('5+ years'));
  assert.equal(output.buckets.missing.find(({ name }) => name === 'Azure Data Factory').requirement, 'preferred');
  assert.ok(output.unknown.includes('SQLAlchemy is welcome'));
  assert.equal(skillPattern('SQL').test('postgresql'), false);
  assert.equal(skillPattern('PySpark').test('pyspark.sql'), true);
  assert.equal(skillPattern('Pull-request policies').test('pull request policies'), true);
  assert.equal(analyze('', 'senior-data-engineer', data), null);
});
