import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSqlFixtures } from '../scripts/sql-fixtures.js';
import { engineeringLabs } from '../src/labs/catalogue.js';
import { defaults, evaluate } from '../src/labs/shared.js';
import { rankingMetrics } from '../src/labs/ai-analytics.js';

const catalogue = new Map(engineeringLabs.map((lab) => [lab.id, lab]));
const fixtures = createSqlFixtures();
const run = (id, input = {}) => {
  const lab = catalogue.get(id);
  return evaluate(lab, { ...defaults(lab), ...input }, fixtures);
};

test('all 27 scenario forms have unique identifiers, valid defaults and a distinct runnable example', () => {
  assert.equal(catalogue.size, 27);
  for (const lab of engineeringLabs) {
    const initial = run(lab.id);
    const example = run(lab.id, lab.example);
    assert.notDeepEqual(example, initial, lab.id);
    for (const { summary, headings, rows } of [initial, example]) {
      assert.ok(summary.length && headings.length && rows.every((row) => row.length === headings.length), lab.id);
    }
  }
});

test('SQL examples execute in SQLite and capture an actual covering-index plan', () => {
  assert.deepEqual(run('sql-playground').rows, [['North', 2, 70], ['South', 1, 50]]);
  assert.deepEqual(run('sql-playground', { query: 'missing' }).rows, [[3, 'Kim']]);
  assert.match(run('sql-plan').rows[0][2], /SCAN orders/);
  assert.match(run('sql-plan', { index: 'yes' }).rows[0][2], /USING COVERING INDEX by_customer_amount/);
});

test('data labs enforce overlap, preserve SCD history and reconcile raw rows', () => {
  assert.deepEqual(run('scd-type-2').rows.map((row) => row.slice(2)), [['2026-01-01', '2026-01-12'], ['2026-01-12', 'Open']]);
  assert.equal(run('medallion').rows.at(-1)[2], 940);
  assert.throws(() => run('medallion', { rows: 1 }), /cannot exceed/);
  assert.throws(() => run('data-quality', { tolerance: '' }), /must be between/);
  assert.match(run('delta-transaction').summary, /retry/);
});

test('Spark calculators expose modeled task waves, skew and invalid memory inputs', () => {
  assert.deepEqual(run('spark-partitions', { size: 2049 }).rows[0], ['Partitions', 17]);
  assert.ok(run('shuffle-skew', { salts: 8 }).rows[1][1] < run('shuffle-skew').rows[1][1]);
  assert.throws(() => run('spark-memory', { heap: 200 }), /smaller than/);
  assert.throws(() => run('spark-partitions', { slots: 1.2 }), /increments/);
});

test('delivery and reliability labs apply environment checks, recovery rules and budget math', () => {
  assert.match(run('cicd-approval').summary, /blocked/);
  assert.match(run('cicd-approval', { approval: 'yes' }).summary, /allowed/);
  assert.match(run('deployment-recovery', { compatible: 'no' }).summary, /roll-forward/);
  assert.equal(run('azure-pipeline', { failure: 'Test' }).rows.at(-1)[1], 'Skipped');
  assert.deepEqual(run('error-budget').rows, [['Allowed failures', 100], ['Remaining failures', 25], ['Burn rate (×)', 0.75]]);
  assert.throws(() => run('error-budget', { total: 0 }), /cannot exceed/);
  assert.equal(run('capacity-planning').rows.at(-1)[1], 8);
});

test('retrieval and analytics labs enforce tenant, duplicate and grain boundaries', () => {
  assert.equal(run('rag-pipeline', { sameTenant: 'no' }).rows.at(-1)[1], 'None');
  assert.deepEqual(rankingMetrics(['A', 'A', 'D'], ['A', 'D'], 2), { precision: 0.5, recall: 0.5, reciprocalRank: 1, ndcg: 1 / (1 + 1 / Math.log2(3)) });
  assert.equal(run('chunking').rows.at(-1)[2], 1000);
  assert.throws(() => run('chunking', { overlap: 250 }), /smaller than/);
  assert.throws(() => run('vector-retrieval', { x: 0, y: 0 }), /zero vector/);
  assert.match(run('dax-context', { mode: 'keep' }).summary, /BLANK/);
  assert.match(run('star-schema', { method: 'grouped' }).summary, /Summed revenue = 160/);
});
