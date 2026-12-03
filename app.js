const root = document.body.dataset.root;
const themeControl = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let chosenTheme;
try { chosenTheme = localStorage.getItem('portfolio-theme'); } catch { /* Storage can be disabled. */ }

function theme() {
  const active = chosenTheme === 'light' || chosenTheme === 'dark' ? chosenTheme : systemTheme.matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = active;
  themeControl.textContent = active === 'dark' ? '☀' : '◐';
  themeControl.setAttribute('aria-label', `Switch to ${active === 'dark' ? 'light' : 'dark'} theme`);
}

themeControl.hidden = false;
themeControl.addEventListener('click', () => {
  chosenTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', chosenTheme); } catch { /* Theme still works on this page. */ }
  theme();
});
systemTheme.addEventListener('change', theme);
theme();

const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('main-nav');
const smallScreen = matchMedia('(max-width: 760px)');
let expanded = false;
function menuState() {
  menu.hidden = !smallScreen.matches;
  navigation.hidden = smallScreen.matches && !expanded;
  menu.setAttribute('aria-expanded', String(expanded && smallScreen.matches));
}
menu.addEventListener('click', () => { expanded = !expanded; menuState(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && expanded && smallScreen.matches) {
    expanded = false;
    menuState();
    menu.focus();
  }
});
smallScreen.addEventListener('change', () => { expanded = false; menuState(); });
menuState();

const status = document.createElement('p');
status.className = 'clipboard-status';
status.setAttribute('role', 'status');
document.body.append(status);
let copyTimer;
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (button) {
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = 'Copied to clipboard.';
    } catch {
      status.textContent = 'Clipboard unavailable. Select the text and copy it manually.';
      const range = document.createRange();
      range.selectNodeContents(button.previousElementSibling);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    copyTimer = setTimeout(() => { status.textContent = ''; }, 3200);
  }
  if (event.target.closest('[data-print]')) window.print();
});

const filterForm = document.querySelector('.filters');
const filterList = document.querySelector('[data-filter-list]');
if (filterForm && filterList) {
  const entries = [...filterList.querySelectorAll('[data-filter-item]')];
  const filterStatus = document.querySelector('.filter-status');
  function filter() {
    const values = Object.fromEntries(new FormData(filterForm));
    const tokens = values.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const entry of entries) {
      const searchable = `${entry.textContent} ${entry.dataset.terms ?? ''}`.toLowerCase();
      const matches = tokens.every((token) => searchable.includes(token))
        && (!values.role || entry.dataset.role?.split(' ').includes(values.role))
        && (!values.tech || entry.dataset.tech?.split('|').includes(values.tech))
        && (!values.evidence || entry.dataset.evidence === values.evidence);
      entry.hidden = !matches;
      if (matches) visible++;
    }
    filterStatus.textContent = `${visible} result${visible === 1 ? '' : 's'}`;
  }
  filterForm.addEventListener('submit', (event) => { event.preventDefault(); filter(); });
  filterForm.addEventListener('input', filter);
  filterForm.addEventListener('reset', () => queueMicrotask(filter));
  filter();
}

const matchForm = document.getElementById('match-form');
if (matchForm) {
  const target = matchForm.elements.target;
  const preset = new URL(location.href).searchParams.get('role');
  if ([...target.options].some(({ value }) => value && value === preset)) target.value = preset;
  target.required = true;
  matchForm.querySelector('fieldset').disabled = false;
  const resultPanel = document.getElementById('match-results');
  const matchStatus = document.getElementById('match-status');
  const labels = {
    required: 'Required skills and qualifications', preferred: 'Preferred qualifications',
    responsibilities: 'Responsibilities', seniority: 'Seniority', platforms: 'Cloud and platforms',
    expectations: 'Engineering and leadership expectations', demonstrated: 'Demonstrated matches',
    partial: 'Partial matches', missing: 'Missing evidence', developing: 'Skills in development',
  };
  let data;
  function element(tag, text, parent) {
    const child = document.createElement(tag);
    child.textContent = text;
    parent.append(child);
    return child;
  }
  function list(title, values, parent) {
    const block = element('section', '', parent);
    element('h3', title, block);
    if (!values.length) {
      element('p', 'No entries detected.', block);
      return;
    }
    const ul = element('ul', '', block);
    values.forEach((value) => element('li', value, ul));
  }
  matchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = matchForm.querySelector('button[type="submit"]');
    const role = target.value;
    const description = matchForm.elements.description.value;
    resultPanel.replaceChildren();
    if (!description.trim()) {
      matchStatus.textContent = 'Paste a job description before comparing.';
      matchForm.elements.description.focus();
      return;
    }
    submit.disabled = true;
    matchStatus.textContent = 'Comparing requirements…';
    try {
      if (!data) {
        const [response, matcher] = await Promise.all([fetch(root + 'matcher-data.json'), import('./matcher.js')]);
        if (!response.ok) throw new Error('Could not load matcher data');
        data = { catalogue: await response.json(), analyze: matcher.analyze };
      }
      const result = data.analyze(description, role, data.catalogue);
      if (!result.role) {
        element('p', 'No track recommendation. Choose a target track manually or include skill requirements.', resultPanel);
        if (result.unknown.length) list('Requirements for manual review', result.unknown, resultPanel);
        matchStatus.textContent = 'No track recommendation.';
        return;
      }
      element('h2', `Evidence for ${result.role.name}`, resultPanel);
      if (result.recommendations.length) {
        const breakdown = element('details', '', resultPanel);
        element('summary', 'How the tracks were ranked', breakdown);
        element('p', 'Core skill matches count for three points and complementary matches for one. Required skills count double. The result describes overlap with the portfolio catalogue.', breakdown);
        list('Track scores', result.recommendations.slice(0, 4).map(({ name, points }) => `${name} · ${points} points`), breakdown);
      }
      const buckets = element('div', '', resultPanel);
      buckets.className = 'match-grid';
      for (const [key, values] of Object.entries(result.buckets)) {
        list(labels[key], values.map((value) => `${value.name} (${value.requirement}) · ${value.reason}`), buckets);
      }
      if (result.unknown.length) list('Requirements for manual review', result.unknown, resultPanel);
      const details = element('details', '', resultPanel);
      element('summary', 'Extracted job requirements', details);
      for (const [key, values] of Object.entries(result.groups)) list(labels[key], values, details);
      const resume = element('a', 'Read the matching résumé', resultPanel);
      resume.href = root + `resume/${result.role.id}/`;
      resume.target = '_blank';
      resume.rel = 'noopener';
      if (result.role.highlights?.length) list('Owner-reported work to review for this track', result.role.highlights, resultPanel);
      if (result.role.interview?.length) list('Interview questions for this track', result.role.interview, resultPanel);
      if (result.projects.length) {
        element('h3', 'Related projects', resultPanel);
        const projectList = element('ul', '', resultPanel);
        for (const project of result.projects) {
          const item = element('li', '', projectList);
          const anchor = element('a', project.name, item);
          anchor.href = root + `case-studies/${project.id}/`;
        }
      }
      element('p', result.buckets.demonstrated.length
        ? 'Use a linked project to show the work, the conditions you tested, and the observed result. Compare employer-specific requirements manually.'
        : 'Add only experience you can substantiate. Use the development priorities on the role page to plan evidence for uncovered requirements.', resultPanel);
      matchStatus.textContent = 'Comparison ready.';
    } catch {
      resultPanel.replaceChildren();
      matchStatus.textContent = 'The local evidence catalogue could not be read. Reload this page and try again.';
    } finally {
      submit.disabled = false;
    }
  });
}
