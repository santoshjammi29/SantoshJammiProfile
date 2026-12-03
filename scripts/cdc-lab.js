import { html, header, link, section } from './templates.js';

export const scenarios = [
  { title: 'Replay and late arrival', before: [['A', 2, 'confirmed']], events: [['A', 2, 'confirmed'], ['A', 1, 'pending'], ['B', 1, 'active']] },
  { title: 'Delete and late update', before: [['A', 1, 'active']], events: [['A', 3, null], ['A', 2, 'late update']] },
  { title: 'Conflicting version', before: [['A', 1, 'active']], events: [['B', 1, 'active'], ['A', 1, 'different payload']] },
];

export function replayScenario({ before, events }) {
  const original = new Map(before.map(([key, version, value]) => [key, { version, value }]));
  const rows = new Map(original);
  const trace = [];
  for (const [key, version, value] of events) {
    const existing = rows.get(key);
    let decision = 'Apply';
    if (existing?.version > version) decision = 'Ignore older version';
    if (existing?.version === version) decision = existing.value === value ? 'Skip duplicate' : 'Conflict';
    trace.push({ key, version, value, decision });
    if (decision === 'Conflict') return { committed: false, rows: original, trace };
    if (decision === 'Apply') rows.set(key, { version, value });
  }
  return { committed: true, rows, trace };
}

function table(caption, headings, rows) {
  return '<table class="lab-table"><caption>' + html(caption) + '</caption><thead><tr>'
    + headings.map((heading) => '<th scope="col">' + html(heading) + '</th>').join('')
    + '</tr></thead><tbody>'
    + rows.map((row) => '<tr>' + row.map((value) => '<td>' + html(value ?? 'Tombstone') + '</td>').join('') + '</tr>').join('')
    + '</tbody></table>';
}

export function cdcLab() {
  return header('CDC replay lab', 'Predict which changes survive a retry, a late delivery, or a conflicting source version. Reveal each trace to check your answer.')
    + section('Synthetic batches', scenarios.map((scenario) => {
      const result = replayScenario(scenario);
      const state = Array.from(result.rows, ([key, { version, value }]) => [key, version, value]);
      return '<section class="section"><h3>' + html(scenario.title) + '</h3>'
        + table('Starting state', ['Key', 'Version', 'Value'], scenario.before)
        + table('Incoming changes in delivery order', ['Key', 'Version', 'Value'], scenario.events)
        + '<details><summary>Reveal result</summary><p>' + (result.committed ? 'Batch committed.' : 'Batch rejected. Any earlier changes in this batch were rolled back.') + '</p>'
        + table('Decision trace', ['Key', 'Version', 'Value', 'Decision'], result.trace.map(({ key, version, value, decision }) => [key, version, value, decision]))
        + table('Stored state after the batch, including tombstones', ['Key', 'Version', 'Value'], state)
        + '</details></section>';
    }).join(''))
    + section('Run the reference implementation', '<p>' + link('../../case-studies/cdc-replay/', 'CDC replay case study and Python source') + '</p>');
}
