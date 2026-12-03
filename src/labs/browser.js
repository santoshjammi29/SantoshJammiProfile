import { defaults, evaluate } from './shared.js';

const form = document.querySelector('[data-engineering-lab]');
if (form) {
  const { engineeringLabs } = await import('./catalogue.js');
  const lab = engineeringLabs.find(({ id }) => id === form.dataset.engineeringLab);
  const fixtures = JSON.parse(form.dataset.fixtures ?? 'null');
  const output = document.getElementById('lab-output');
  const feedback = document.getElementById('lab-feedback');

  function element(tag, parent, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
  }

  function update() {
    try {
      const { summary, headings, rows } = evaluate(lab, Object.fromEntries(new FormData(form)), fixtures);
      output.replaceChildren();
      element('pre', output, summary);
      const table = element('table', output);
      table.className = 'lab-table';
      element('caption', table, 'Output for the selected inputs');
      const heading = element('tr', element('thead', table));
      headings.forEach((value) => { element('th', heading, value).scope = 'col'; });
      const body = element('tbody', table);
      rows.forEach((row) => {
        const entry = element('tr', body);
        row.forEach((value) => element('td', entry, value));
      });
      feedback.textContent = 'Result updated.';
    } catch (error) {
      output.replaceChildren();
      feedback.textContent = error.message;
    }
  }

  form.querySelector('fieldset').disabled = false;
  form.addEventListener('submit', (event) => { event.preventDefault(); update(); });
  function applyPreset(overrides = {}) {
    for (const [key, value] of Object.entries({ ...defaults(lab), ...overrides })) {
      form.elements.namedItem(key).value = value;
    }
    update();
  }

  form.addEventListener('reset', (event) => {
    event.preventDefault();
    applyPreset();
  });
  form.querySelector('[data-example]').addEventListener('click', () => applyPreset(lab.example));
}
