import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadContent, publicContent, siteUrl, validateContent } from '../scripts/content.js';
import { resumeVariants, resumeWork } from '../scripts/resumes.js';
import { analyze, skillPattern } from '../src/matcher.js';
import { html } from '../scripts/templates.js';

const content = loadContent();
const data = publicContent(content);

test('each role has its own public route, evidence matrix, and résumé', () => {
  assert.equal(data.roles.length, 8);
  assert.equal(new Set(data.roles.map((role) => role.headline)).size, 8);
  assert.equal(new Set(data.roles.map((role) => JSON.stringify(role.groups))).size, 8);
  assert.equal(new Set(data.roles.filter((role) => role.priority === 'primary')).size, 4);
  assert.equal(resumeVariants(data).length, 9);
  const variants = resumeVariants(data);
  assert.equal(new Set(variants.map(({ summary }) => summary)).size, 9);
  for (const variant of variants) {
    const experience = variant.sections.find(([name]) => name === 'Professional Experience')[1];
    assert.equal(experience.length, 5);
    assert.match(experience[1].heading, /Larsen & Toubro/);
    assert.deepEqual(experience.slice(2).map(({ heading }) => heading.split(' — ')[0]),
      ['Technology Analyst', 'Senior System Engineer', 'System Engineer']);
    assert.match(experience[0].heading, /Senior Data Engineer, Tata Consultancy Services/);
    assert.deepEqual(experience[0].bullets, resumeWork(content.resume, variant.id));
    assert.ok(experience[0].bullets.length >= 6);
    assert.equal(variant.sections.some(([name]) => name === 'Selected Projects'), false);
    const skillsSummary = variant.sections.find(([name]) => name === 'Skills')[1];
    assert.equal(skillsSummary.length, 6);
    const skills = variant.sections.find(([name]) => name === 'Technical Skills')[1];
    assert.equal(skills.length, 4);
  }
});

test('rejects schema failures, invalid references, and unsafe canonical URLs', () => {
  for (const invalid of [
    (copy) => { copy.roles.pop(); },
    (copy) => { copy.roles[0].groups.Programming.push('unknown'); },
    (copy) => { copy.skills[0].roles.bad = 'core'; },
    (copy) => { copy.roles[0].experience.push('unknown'); },
    (copy) => { copy.history.certifications[0].public = true; },
    (copy) => { copy.skills[0].evidence = 'unverified'; },
    (copy) => { copy.resume.variants['ai-data-engineer'].priorities.push('unknown'); },
    (copy) => { copy.resume.certifications.push('unknown'); },
    (copy) => { copy.resume.variants.general.credentials.push('unknown'); },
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
  const variants = resumeVariants(result);
  const text = JSON.stringify(variants);
  const chronology = (variant) => variant.sections.find(([name]) => name === 'Professional Experience')[1]
    .map(({ heading }) => heading);
  assert.ok(variants.every((variant) => JSON.stringify(chronology(variant)) === JSON.stringify(chronology(variants[0]))));
  assert.doesNotMatch(text, /demo-private|Larsen|FinOps Specialist/i);
  assert.match(text, /Senior Data Engineer, Tata Consultancy Services/);
  assert.match(text, /"Certifications"/);
  assert.equal(result.history.experience.length, 2);
  copy.history.experience[0].verification = 'verified';
  copy.history.experience[0].title = 'Verified test title';
  copy.history.experience[0].highlights = ['Verified test outcome'];
  const verified = resumeVariants(publicContent(validateContent(copy)));
  assert.ok(verified.every((variant) => JSON.stringify(chronology(variant)) === JSON.stringify(chronology(verified[0]))));
  assert.match(chronology(verified[0])[0], /Verified test title/);
});

test('matches aliases and boundaries and preserves preferred versus required sections', () => {
  const output = analyze('Responsibilities:\nDesign cloud pipelines.\nRequired skills:\n5+ years with Python and CDC\nPreferred: ADF and Kubernetes\nSQLAlchemy is welcome', 'senior-data-engineer', data);
  assert.deepEqual(output.buckets.demonstrated.map(({ name }) => name), ['Python', 'CDC']);
  assert.ok(output.groups.platforms.some((line) => line.includes('Kubernetes')));
  assert.ok(output.groups.expectations.includes('Design cloud pipelines.'));
  assert.ok(output.groups.seniority[0].includes('5+ years'));
  assert.equal(output.buckets.partial.find(({ name }) => name === 'Azure Data Factory').requirement, 'preferred');
  assert.equal(output.buckets.missing.find(({ name }) => name === 'Kubernetes').requirement, 'preferred');
  assert.ok(output.unknown.includes('SQLAlchemy is welcome'));
  assert.equal(skillPattern('SQL').test('postgresql'), false);
  assert.equal(skillPattern('PySpark').test('pyspark.sql'), true);
  assert.equal(skillPattern('Pull-request policies').test('pull request policies'), true);
  assert.equal(analyze('', 'senior-data-engineer', data), null);
});

test('automatic job matching explains evidence and leaves unknown descriptions unclassified', () => {
  const result = analyze('Required: PySpark, Delta Lake, Unity Catalog. Preferred: Structured Streaming.', 'auto', data);
  assert.ok(result.role);
  assert.equal(result.role.id, result.recommendations[0].id);
  assert.ok(result.recommendations[0].points > 0);
  assert.ok(Object.values(result.buckets).flat().every(({ reason }) => typeof reason === 'string'));
  assert.equal(analyze('Required: unrelated certification', 'auto', data).role, null);
});
