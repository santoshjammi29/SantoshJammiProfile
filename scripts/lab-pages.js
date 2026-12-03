import { createSqlFixtures } from './sql-fixtures.js';
import { card, header, html, link, section } from './templates.js';
import { engineeringLabs, labGroups } from '../src/labs/catalogue.js';
import { defaults, evaluate } from '../src/labs/shared.js';

export function labDirectory(projects) {
  const sources = new Set(projects.flatMap(({ source, benchmark }) => [source, benchmark]).filter(Boolean));
  const downloads = [...sources, 'test_labs.py', 'local_benchmark.py', 'LICENSE'].map((file) =>
    '<li>' + link('../labs/' + file, file, 'download') + '</li>').join('');
  return header('Engineering lab', 'Run bounded engineering exercises with synthetic inputs. Each lab includes its model, assumptions and a worked example.')
    + section('Change data capture', '<div class="grid">' + card('CDC replay lab', 'cdc-replay/', 'Inspect duplicate delivery, tombstones and atomic rollback.', '') + '</div>')
    + labGroups.map(([heading, labs]) => section(heading, '<div class="grid">' + labs.map((lab) =>
      card(lab.title, lab.id + '/', lab.description, '')).join('') + '</div>')).join('')
    + '<section class="section" id="python-sources"><h2>Python sources and tests</h2>'
    + '<p>Save the sources and license in a directory called <code>labs</code>. Save the test suite beside it, then run <code>python3 -m unittest test_labs</code>. The benchmark runs with <code>python3 -m labs.local_benchmark</code>.</p>'
    + '<ul class="download-links">' + downloads + '</ul></section>';
}

function input(name, field) {
  const value = html(field.value);
  const control = field.options
    ? '<select name="' + html(name) + '">' + Object.entries(field.options).map(([id, text]) =>
      '<option value="' + html(id) + '"' + (id === field.value ? ' selected' : '') + '>' + html(text) + '</option>').join('') + '</select>'
    : '<input name="' + html(name) + '" type="number" min="' + field.min + '" max="' + field.max + '" step="' + field.step + '" value="' + value + '" required>';
  return '<label>' + html(field.label) + control + '</label>';
}

function markup({ summary, headings, rows }) {
  return '<pre>' + html(summary) + '</pre><table class="lab-table"><caption>Output for the selected inputs</caption><thead><tr>'
    + headings.map((heading) => '<th scope="col">' + html(heading) + '</th>').join('')
    + '</tr></thead><tbody>'
    + rows.map((row) => '<tr>' + row.map((value) => '<td>' + html(value) + '</td>').join('') + '</tr>').join('')
    + '</tbody></table>';
}

export function labPages() {
  const sql = createSqlFixtures();
  return engineeringLabs.map((lab) => {
    const fixtures = lab.id.startsWith('sql-') ? sql : null;
    const fields = Object.entries(lab.fields).map(([name, field]) => input(name, field)).join('');
    const body = header(lab.title, lab.description)
      + section('Method', '<p>' + html(lab.methodology) + '</p><p>' + link(lab.reference, 'Technical reference') + '</p>')
      + section('Set inputs', '<form class="match-form lab-form" data-engineering-lab="' + lab.id + '"'
        + (fixtures ? ' data-fixtures="' + html(JSON.stringify(fixtures)) + '"' : '') + '><fieldset disabled><legend>Scenario inputs</legend>'
        + fields + '<div class="hero-actions"><button class="button primary" type="submit">Run scenario</button>'
        + '<button type="button" class="quiet" data-example>Load example</button><button type="reset" class="quiet">Reset</button></div></fieldset></form>'
        + '<noscript><p>The default result is available below. Enable JavaScript to change inputs.</p></noscript>')
      + section('Result', '<p id="lab-feedback" role="status"></p><div id="lab-output">' + markup(evaluate(lab, defaults(lab), fixtures)) + '</div>');
    return { path: 'engineering-lab/' + lab.id + '/', title: lab.title, description: lab.description, body, module: 'labs/browser.js' };
  });
}
