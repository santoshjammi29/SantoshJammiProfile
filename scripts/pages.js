import { labDirectory, labPages } from './lab-pages.js';
import { knowledgePages, privacyPage, changelogPage } from './knowledge.js';
import { cdcLab } from './cdc-lab.js';
import { resumeWork } from './resumes.js';
import { evidenceLabels } from './content.js';
import { html, route, items, link, tags, header, section, card, resumeFilename, resumeFormats, newTab, diagram, controls, select, copyBlock } from './templates.js';

const labels = (roles) => roles.map((role) => [role.id, role.name]);
const evidenceChoices = (records) => Object.entries(evidenceLabels).filter(([key]) => records.some((record) => record.evidence === key));

function projectCard(project, root) {
  return card(project.name, root + route('case-studies', project.id), project.summary, evidenceLabels[project.evidence],
    tags(project.technologies), `data-filter-item data-role="${html(project.roles.join(' '))}" data-evidence="${project.evidence}" data-tech="${html(project.technologies.join('|'))}"`);
}

function roleCard(role, root) {
  return card(role.name, root + route('roles', role.id), role.headline, '', '<span class="card-arrow" aria-hidden="true">↗</span>',
    `data-filter-item data-role="${role.id}" data-accent="${role.accent}"`);
}

function skillCard(skill, root, role) {
  const sources = [
    ...skill.projects.map((id) => link(root + route('case-studies', id), 'Project evidence')),
    ...skill.evidenceUrls.map((url) => link(url, 'Supporting evidence')),
  ];
  return `<article class="skill-row" data-filter-item data-role="${html(Object.keys(skill.roles).join(' '))}" data-evidence="${skill.evidence}" data-terms="${html(skill.aliases.join(' '))}">
    <h3>${html(skill.name)}</h3><p>${html(evidenceLabels[skill.evidence])}${role ? ` · ${html(skill.roles[role.id])}` : ''} · ${html(skill.difficulty)}${skill.lastVerified ? ` · Reviewed <time datetime="${skill.lastVerified}">${skill.lastVerified}</time>` : ''}</p>
    ${skill.aliases.length ? `<p>Also called ${html(skill.aliases.join(', '))}</p>` : ''}
    ${sources.length ? `<ul class="download-links">${sources.map((source) => `<li>${source}</li>`).join('')}</ul>` : ''}
  </article>`;
}

function employmentDetails(row, resume, open = false) {
  const title = row.title ?? (row.id === resume.employment ? resume.employmentTitle : null);
  const label = row.verification === 'verified' ? 'Verified' : 'Owner-reported';
  return `<details${open ? ' open' : ''}><summary>${html(row.organization)} <span>${html(row.dates)}</span></summary>
    <p>${title ? `<strong>${html(title)}</strong> · ` : ''}${label}</p>
    ${row.highlights?.length ? items(row.highlights) : ''}
    ${(resume.earlierRoles[row.id] ?? []).map((job) => `<h3>${html(job.title)}</h3>
      <p>${html(job.dates)} · ${html(job.location)}</p>${items(job.bullets)}`).join('')}</details>`;
}

function experiencePage({ history, resume }) {
  const current = history.experience.find(({ id }) => id === resume.employment);
  const highlights = resumeWork(resume, 'general');
  return header('Professional experience', 'Career history and selected work from the public résumé.')
    + section('Employment history', history.experience.map((row) => employmentDetails(row, resume, true)).join(''))
    + (current ? section('Selected work at ' + current.organization,
      '<p>These project responsibilities and outcomes come from the owner-supplied résumé.</p>' + items(highlights)) : '')
    + section('Personal engineering projects', `<p>${link('../case-studies/', 'Review the case studies')} for implementation details, source code and test instructions.</p>`)
    + `<div class="hero-actions">${link('../resume/', 'Browse résumés', 'class="button primary"')}${link('../contact/', 'Contact', 'class="button secondary"')}</div>`;
}

function home({ profile, roles, projects }) {
  return `<section class="hero">
  <div class="hero-main"><p class="kicker">${html(profile.name)}</p><h1>${html(profile.identity)}</h1><p class="hero-summary">${html(profile.summary)}</p><div class="hero-actions">${link('experience/', 'View experience', 'class="button primary"')}${link('resume/', 'View résumés', 'class="button secondary"')}${link('engineering-lab/', 'Try the engineering lab', 'class="button secondary"')}</div></div>
  <aside class="hero-aside" aria-label="Featured case studies">
    <p class="hero-aside-title">Featured case studies</p>
    <ul>
      <li><span class="case-tag">CDC</span><div><strong><a href="case-studies/cdc-replay/">Reliable data pipelines</a></strong><span>Replay, reconcile, and recover</span></div></li>
      <li><span class="case-tag">CI/CD</span><div><strong><a href="case-studies/release-promotion/">Automated delivery</a></strong><span>Build once, promote by digest</span></div></li>
      <li><span class="case-tag">RAG</span><div><strong><a href="case-studies/retrieval-evaluation/">AI data infrastructure</a></strong><span>Index, retrieve, and evaluate</span></div></li>
    </ul>
  </aside>
</section>
<section class="section"><div class="section-heading"><div><h2>Primary career tracks</h2><p>Role-specific competencies, projects, and résumés.</p></div>${link('roles/', 'All eight tracks →')}</div><div class="grid role-grid career-cards">${roles.filter((role) => role.priority === 'primary').map((role) => roleCard(role, '')).join('')}</div></section>
<section class="section"><div class="section-heading"><div><h2>Selected engineering work</h2><p>Executable references with sources and tests.</p></div>${link('projects/', 'Project directory →')}</div><div class="grid">${projects.filter((project) => project.evidence === 'implemented').map((project) => projectCard(project, '')).join('')}</div></section>
<section class="section callout"><div><h2>Review a job description</h2><p>Compare role requirements with the evidence in this portfolio. Pasted text stays in your browser.</p></div>${link('match/', 'Open job matcher', 'class="button secondary"')}</section>`;
}

function rolePage(data, role) {
  const root = '../../';
  const keywordSkills = Object.values(role.groups).flat().map((id) => data.skills.find((skill) => skill.id === id))
    .filter((skill) => skill.roles[role.id] === 'core');
  const related = role.projects.map((id) => data.projects.find((project) => project.id === id));
  const history = data.history.experience.filter((row) => role.experience.includes(row.id));
  const certs = data.history.certifications.filter((row) => role.credentials.includes(row.id));
  const interview = role.interview.map(({ question, outline }) => `<details><summary>${html(question)}</summary><p>${html(outline)}</p></details>`).join('');
  const matrix = Object.entries(role.groups).map(([group, ids]) =>
    `<details class="matrix-group"><summary>${html(group)} <span>${ids.length} skills</span></summary><div class="skill-grid">${ids.map((id) => skillCard(data.skills.find((skill) => skill.id === id), root, role)).join('')}</div></details>`).join('');
  return header(role.name, role.headline)
    + `<p class="lede">${html(role.summary)}</p><p>${html(role.description)}</p><div class="hero-actions">${link(root + route('resume', role.id), 'Open role résumé', `class="button primary" ${newTab}`)}${link(root + `match/?role=${role.id}`, 'Match a job description', 'class="button secondary"')}${link(root + route('recruiter', role.id), 'Open recruiter brief', 'class="button secondary"')}</div>`
    + section('Responsibilities', items(role.responsibilities))
    + section('Competency matrix', `<p>Core and complementary skills for this target track. Each entry shows its evidence level and searchable terminology.</p>${matrix}`)
    + section('Job-description terminology', '<p>Common terms for this track. Open a competency to see the evidence level before using it in an application.</p>' + tags(keywordSkills.slice(0, 16).map((skill) => skill.name)))
    + section('Projects and architecture', `<div class="grid">${related.map((project) => projectCard(project, root)).join('')}</div>`)
    + section('Professional timeline', history.map((row) => employmentDetails(row, data.resume)).join('') + `<p>${link(root + 'experience/', 'View full experience')}</p>`)
    + section('Credential mapping', `<h3>Published credentials</h3>${certs.length ? `<ul>${certs.map((row) => `<li>${link(row.url, row.name)}</li>`).join('')}</ul>` : '<p>Issuer verification is pending.</p>'}
      <h3>Relevant study and certification paths</h3><ul>${role.certificationTargets.map(({ name, url }) => `<li>${link(url, name)}</li>`).join('')}</ul>`)
    + section('Interview preparation', interview)
    + section('Learning roadmap', items(role.roadmap, 'ol') + `<p><strong>Development priority</strong> ${html(role.gap)}</p>`)
    + section('LinkedIn draft', role.linkedin.headlines.map((line) => copyBlock(line, 'Copy LinkedIn headline')).join('') + copyBlock(role.linkedin.about, 'Copy LinkedIn About'));
}

function recruiterRole(data, role, variant) {
  const root = '../../';
  const selection = data.resume.variants[role.id];
  const employment = data.history.experience.filter(({ id }) => role.experience.includes(id));
  const references = role.projects.map((id) => data.projects.find((project) => project.id === id));
  const verifiedCredentials = data.history.certifications.filter(({ id }) => role.credentials.includes(id));
  return header('Hiring for ' + role.name, variant.summary)
    + `<div class="hero-actions">
      ${link(root + route('resume', role.id), 'View résumé', 'class="button primary"')}
      ${link(root + route('resume', role.id) + 'resume.pdf', 'Download PDF', 'class="button secondary" download')}
      ${link(data.profile.linkedin, 'Contact on LinkedIn', 'class="button secondary"')}</div>`
    + section('Relevant competencies', items(selection.competencies))
    + section('Selected professional work', '<p>These examples come from the owner-supplied résumé.</p>'
      + items(resumeWork(data.resume, role.id)))
    + (employment.length ? section('Career history', employment.map((row) => employmentDetails(row, data.resume)).join('')) : '')
    + (verifiedCredentials.length ? section('Verified credentials',
      '<ul>' + verifiedCredentials.map(({ url, name }) => '<li>' + link(url, name) + '</li>').join('') + '</ul>') : '')
    + section('Project evidence', `<div class="grid">${references.map((project) => projectCard(project, root)).join('')}</div>`)
    + `<p>${link(root + route('roles', role.id), 'Explore the competency matrix and interview questions')}</p>`;
}

function projectCase(project) {
  const { problem, constraints, alternatives, operations, lessons } = project.case;
  return `<p class="kicker">${html(evidenceLabels[project.evidence])} · Personal reference</p>` + header(project.name, project.summary)
    + section('Context and requirements', `<p>${html(problem)}</p><p>${html(constraints)}</p>`)
    + section('Architecture', diagram(project.architecture))
    + (project.id === 'cdc-replay' ? `<p>${link('../../engineering-lab/cdc-replay/', 'Try the CDC replay lab')}</p>` : '')
    + section('Alternatives and implementation', `<p>${html(alternatives)}</p>${project.source ? `<p>${link('../../labs/' + project.source, 'Download executable Python reference', 'download')} · ${link('../../labs/test_labs.py', 'Download test suite', 'download')} · ${link('../../labs/LICENSE', 'License')}</p><p>Save the complete Python lab sources from the lab directory inside a folder named <code>labs</code>. From its parent, run <code>python3 -m labs.${html(project.source.slice(0, -3))}</code>. To run the shared suite, download the sources from the ${link('../../engineering-lab/#python-sources', 'lab directory')}, place <code>test_labs.py</code> next to the folder and run <code>python3 -m unittest test_labs</code>.</p>` : ''}`)
    + (project.benchmark ? section('Spark join benchmark', `<p>${link('../../labs/' + project.benchmark, 'Download the synthetic Spark benchmark', 'download')}. Install PySpark 3.5.8 and Java 17, then run <code>python3 ${html(project.benchmark)} --rows 100000 --trials 3</code>. It verifies the physical join strategies and checks equal outputs.</p>`) : '')
    + section('Security, cost and operations', `<p>${html(operations)}</p>`)
    + section('Results and lessons', `<p>${html(project.result)}</p><p>${html(lessons)}</p>`);
}

function resumeLine(value, emphasize) {
  const separator = value.indexOf(' — ');
  return emphasize && separator > 0
    ? `<strong>${html(value.slice(0, separator))}</strong>${html(value.slice(separator))}`
    : html(value);
}

export function resumePage(variant, root) {
  const list = (values, emphasize = false) => `<ul>${values.map((value) => `<li>${resumeLine(value, emphasize)}</li>`).join('')}</ul>`;
  const blocks = variant.sections.map(([title, values, type]) => {
    let body;
    if (type === 'groups') {
      body = values.map(({ heading, employer, nested, detail, bullets, url }) => {
        const separator = title === 'Professional Experience' && !nested ? heading.indexOf(' — ') : -1;
        const headingText = separator > 0
          ? `${html(heading.slice(0, separator + 3))}<em>${html(heading.slice(separator + 3))}</em>`
          : html(heading);
        return `${employer ? `<h3 class="resume-employer">${html(employer)}</h3>` : ''}
          <div class="resume-group${nested ? ' resume-nested' : ''}">
          <div class="resume-job-heading"><h3>${headingText}</h3>${detail ? `<p>${detail.split('\n').map((line) => `<span>${html(line)}</span>`).join('')}</p>` : ''}</div>
          ${list(bullets, title === 'Professional Experience')}${url ? `<p class="resume-project-link">${link(url, url)}</p>` : ''}</div>`;
      }).join('');
    } else if (type === 'credentials' || type === 'skills') {
      body = `<div class="resume-grid resume-grid-${type}">${values.map((value) => {
        const separator = value.indexOf(' — ');
        return `<div><strong>${html(value.slice(0, separator))}</strong><p>${html(value.slice(separator + 3))}</p></div>`;
      }).join('')}</div>`;
    } else {
      body = values.map((value) => `<p>${html(value)}</p>`).join('');
    }
    return `<section class="resume-section${title === variant.pageBreakBefore ? ' resume-page-break' : ''}">
      <h2>${html(title)}</h2>${body}</section>`;
  }).join('');
  return `<div class="resume-tools" role="group" aria-label="Résumé download and print options">
  ${resumeFormats(root, variant.id)}<button type="button" data-print class="quiet">Print résumé</button></div>
<article class="resume-sheet">
<header class="resume-heading"><div class="resume-title-line"><h1>${html(variant.name)}</h1><p class="resume-headline">${html(variant.headline)}</p></div>
<div class="download-links resume-contact">${variant.contact.map(({ label, url }) => link(url, label)).join('')}<span>${html(variant.location)}</span></div></header>
<section class="resume-section resume-summary"><h2>Professional Summary</h2>${list(variant.summaryBullets)}</section>
${blocks}
</article>`;
}

export function pages(data, variants, recruiter) {
  const { profile, roles, projects, skills } = data;
  const roleChoices = labels(roles);
  const technologies = [...new Set(projects.flatMap((project) => project.technologies))].sort();
  const result = [];
  const add = (path, title, description, body, accent) => result.push({ path, title, description, body, accent });
  add('', profile.identity, profile.summary, home(data));
  add('experience/', 'Professional experience', 'Review career history and selected professional work.', experiencePage(data));
  add('engineering-lab/', 'Engineering lab', 'Practice SQL, Spark, DataOps, AI retrieval and reliability with synthetic input.', labDirectory(projects));
  add('engineering-lab/cdc-replay/', 'CDC replay lab', 'Explore duplicate delivery, tombstones and atomic rollback in synthetic CDC batches.', cdcLab());
  result.push(...labPages());
  add('privacy/', 'Privacy', 'How the portfolio handles job descriptions, browser preferences and external links.', privacyPage());
  add('changelog/', 'Changelog', 'Review major portfolio releases.', changelogPage());
  const knowledge = knowledgePages();
  result.push(...knowledge);
  add('roles/', 'Career tracks', 'Explore eight data, cloud and AI engineering career tracks.',
    header('Career tracks', 'Explore skills, projects, interview preparation, and résumés for each specialization.')
    + ['primary', 'specialization'].map((priority) => section(priority === 'primary' ? 'Primary tracks' : 'Additional specializations',
      `<div class="grid role-grid">${roles.filter((role) => role.priority === priority).map((role) => roleCard(role, '../')).join('')}</div>`)).join(''));
  for (const role of roles) add(route('roles', role.id), role.name, role.summary, rolePage(data, role), role.accent);
  add('projects/', 'Projects', 'Find engineering projects by role, technology and evidence level.',
    header('Projects', 'Find executable labs and reference designs by role, technology, or evidence level.')
    + controls('Search projects', select('role', 'Track', roleChoices) + select('tech', 'Technology', technologies.map((value) => [value, value])) + select('evidence', 'Evidence', evidenceChoices(projects)))
    + `<div class="grid" data-filter-list>${projects.map((project) => projectCard(project, '../')).join('')}</div>`);
  add('skills/', 'Skills explorer', 'Search competencies and inspect the evidence behind each skill.',
    header('Skills explorer', 'Search engineering competencies, aliases, and supporting project evidence.')
    + controls('Search skills', select('role', 'Track', roleChoices) + select('evidence', 'Evidence', evidenceChoices(skills)))
    + `<div class="skill-grid" data-filter-list>${[...skills].sort((a, b) => a.name.localeCompare(b.name, 'en')).map((skill) => skillCard(skill, '../')).join('')}</div>`);
  add('case-studies/', 'Case studies', 'Read engineering case studies about architecture, constraints and operational trade-offs.',
    header('Case studies', 'See the requirements, design choices, failure modes, and observed or proposed checks behind each reference.')
    + `<div class="grid">${projects.map((project) => projectCard(project, '../')).join('')}</div>`);
  for (const project of projects) add(route('case-studies', project.id), project.name, project.summary, projectCase(project));
  add('resume/', 'Résumés', 'Read the general résumé or one of eight role-specific editions.',
    header('Résumés', 'Choose the general résumé or an edition tailored to a role. Open the full version or download PDF and editable Word files.')
    + `<div class="grid resume-index">${variants.map((variant) => {
      const url = '../' + route('resume', variant.id);
      const downloads = `<ul class="download-links"><li>${link(url + 'resume.pdf', 'PDF', `download="${resumeFilename(variant.id, 'pdf')}" aria-label="${html(variant.label)} PDF"`)}</li>
        <li>${link(url + 'resume.docx', 'DOCX', `download="${resumeFilename(variant.id, 'docx')}" aria-label="${html(variant.label)} DOCX"`)}</li></ul>`;
      return card(variant.label, url, variant.summary, variant.positioning, downloads, `data-accent="${variant.accent}"`, newTab);
    }).join('')}</div>`);
  for (const variant of variants) add(route('resume', variant.id), `${variant.label} résumé`.replace('résumé résumé', 'résumé'), variant.summary, resumePage(variant, '../../'), variant.accent);
  add('blog/', 'Technical writing', 'Explore engineering notes, case studies and the Modern Data Engineer learning portal.',
    header('Technical writing', 'Architecture decisions and reproducible experiments from the portfolio.')
    + section('Articles', `<div class="grid">${knowledge.map((article) => card(article.title, '../' + article.path, article.description, 'Article')).join('')}</div>`)
    + section('Reproducible measurements', '<p>' + link('../labs/local_benchmark.py', 'Download the local CDC and retrieval benchmark', 'download') + ' and run it with the Python lab sources.</p>')
    + section('Engineering case studies', `<div class="grid">${projects.filter((project) => project.evidence === 'implemented').map((project) => projectCard(project, '../')).join('')}</div>`)
    + section('Learning portal', `<p>${link(profile.writing, 'Modern Data Engineer')}</p>`));
  add('contact/', 'Contact', 'Connect with Santosh Jammi for engineering work and open-source collaboration.',
    header('Contact', 'Connect about data platforms, automated delivery, and AI data infrastructure.')
    + `<div class="hero-actions">${link(profile.linkedin, 'Connect on LinkedIn', 'class="button primary"')}${link(profile.github, 'View GitHub profile', 'class="button secondary"')}</div>`
    + section('Recruiter and collaboration kit', `<p>${link('../recruiter/', 'View headlines, About drafts, and introduction templates')}</p>`));
  add('recruiter/', 'Recruiter kit', 'Copy role-specific LinkedIn drafts and introduction templates.',
    header('Recruiter kit', 'Review experience, find the right résumé and explore relevant implementation evidence.')
    + `<div class="hero-actions">${link('../experience/', 'View experience', 'class="button primary"')}${link('../resume/', 'Browse résumés', 'class="button secondary"')}${link(profile.linkedin, 'Contact on LinkedIn', 'class="button secondary"')}</div>`
    + section('Professional identity', copyBlock(recruiter.umbrella, 'Copy umbrella headline') + copyBlock(profile.about, 'Copy umbrella About'))
    + section('Introductions', Object.entries(recruiter.messages).map(([name, value]) => `<h3>${html(name)}</h3>${copyBlock(value, `Copy ${name}`)}`).join(''))
    + section('Featured work', `<div class="grid">${projects.filter((project) => project.evidence === 'implemented').map((project) => projectCard(project, '../')).join('')}</div>`)
    + section('Technical post ideas', items(recruiter.posts))
    + section('Recruiter briefs by role', `<div class="grid role-grid">${roles.map((role) =>
      card(role.name, role.id + '/', role.headline, '')).join('')}</div>`));
  for (const role of roles) {
    const variant = variants.find(({ id }) => id === role.id);
    add(route('recruiter', role.id), role.name + ' recruiter brief', variant.summary, recruiterRole(data, role, variant), role.accent);
  }
  add('search/', 'Search the portfolio', 'Search role pages, projects, skills, case studies and downloads.',
    header('Search the portfolio', 'Find experience, a track, project, skill, or résumé.')
    + controls('Search the portfolio', '')
    + `<div class="grid" data-filter-list>${card('Professional experience', '../experience/', 'Career history and selected work in data platforms and DataOps.', '', '', 'data-filter-item')}${card('CDC replay lab', '../engineering-lab/cdc-replay/', 'Explore change data capture, duplicate deliveries, tombstones and atomic rollback.', '', '', 'data-filter-item')}${[...result.filter(({ path }) => path.startsWith('engineering-lab/') && !['engineering-lab/', 'engineering-lab/cdc-replay/'].includes(path)), ...knowledge]
      .map(({ path, title, description }) => card(title, '../' + path, description, '', '', 'data-filter-item')).join('')}
      ${roles.map((role) => roleCard(role, '../')).join('')}${projects.map((project) => projectCard(project, '../')).join('')}${variants.map((variant) => card(variant.label, '../' + route('resume', variant.id), variant.summary, 'Résumé', '', 'data-filter-item', newTab)).join('')}${skills.map((skill) => skillCard(skill, '../')).join('')}</div>`);
  add('match/', 'Job description matcher', 'Compare requirements with documented engineering evidence on this device.',
    header('Job description matcher', 'A heuristic comparison against this portfolio’s evidence. Pasted job descriptions stay in your browser.')
    + `<form id="match-form" class="match-form"><fieldset disabled>${select('target', 'Target track', [['auto', 'Suggest a track automatically'], ...roleChoices]).replace('<option value="">All</option>', '')}
<label>Job description<textarea name="description" rows="10" maxlength="30000" required placeholder="Paste the role responsibilities and qualifications"></textarea></label>
<button class="button primary" type="submit">Compare requirements</button></fieldset><p id="match-status" role="status"></p></form><div id="match-results"></div><noscript><p>Enable JavaScript to compare requirements locally.</p></noscript>`);
  return result;
}
