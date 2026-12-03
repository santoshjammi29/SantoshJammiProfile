import { knowledgePages, privacyPage, changelogPage } from './knowledge.js';
import { resumeWork } from './resumes.js';
import { evidenceLabels } from './content.js';
import { html, route, items, link, header, section, card, resumeFilename, resumeFormats, newTab, controls, select, copyBlock } from './templates.js';

const labels = (roles) => roles.map((role) => [role.id, role.name]);
const evidenceChoices = (records) => Object.entries(evidenceLabels).filter(([key]) => records.some((record) => record.evidence === key));

function roleCard(role, root) {
  return card(role.name, root + route('roles', role.id), role.headline, '', '<span class="card-arrow" aria-hidden="true">↗</span>',
    `data-filter-item data-role="${role.id}" data-accent="${role.accent}"`);
}

function skillCard(skill, root, role) {
  const sources = skill.evidenceUrls.map((url) => link(url, 'Supporting evidence'));
  return `<article class="skill-row" data-filter-item data-role="${html(Object.keys(skill.roles).join(' '))}" data-evidence="${skill.evidence}" data-terms="${html(skill.aliases.join(' '))}">
    <h3>${html(skill.name)}</h3><p>${html(evidenceLabels[skill.evidence])}${role ? ` · ${html(skill.roles[role.id])}` : ''} · ${html(skill.difficulty)}${skill.lastVerified ? ` · Reviewed <time datetime="${skill.lastVerified}">${skill.lastVerified}</time>` : ''}</p>
    ${skill.aliases.length ? `<p>Also called ${html(skill.aliases.join(', '))}</p>` : ''}
    ${sources.length ? `<ul class="download-links">${sources.map((source) => `<li>${source}</li>`).join('')}</ul>` : ''}
  </article>`;
}

function employmentDetails(row, resume, open = false) {
  const title = row.title ?? (row.id === resume.employment ? resume.employmentTitle : null);
  return `<details${open ? ' open' : ''}><summary>${html(row.organization)} <span>${html(row.dates)}</span></summary>
    ${title ? `<p><strong>${html(title)}</strong></p>` : ''}
    ${row.highlights?.length ? items(row.highlights) : ''}
    ${(resume.earlierRoles[row.id] ?? []).map((job) => `<h3>${html(job.title)}</h3>
      <p>${html(job.dates)} · ${html(job.location)}</p>${items(job.bullets)}`).join('')}</details>`;
}

function experiencePage({ history, resume }) {
  const current = history.experience.find(({ id }) => id === resume.employment);
  const highlights = resumeWork(resume, 'general');
  return header('Professional experience', 'Career chronology and enterprise delivery across Azure, Microsoft Fabric, and Databricks.')
    + section('Employment history', history.experience.map((row) => employmentDetails(row, resume, true)).join(''))
    + (current ? section('Key accomplishments at ' + current.organization,
      '<p>Core engineering leadership, lakehouse delivery, FinOps, and governance outcomes.</p>' + items(highlights)) : '')
    + `<div class="hero-actions">${link('../resume/', 'Browse résumés', 'class="button primary"')}${link('../contact/', 'Contact', 'class="button secondary"')}</div>`;
}

function home({ profile, roles }) {
  const editions = [
    ['01', 'General Résumé', 'resume/general/', 'End-to-end Azure, Fabric & Lakehouse platform delivery', 'blue'],
    ['02', 'Technical Data Architect', 'resume/data-architect/', 'Enterprise Azure, Fabric & regulated lakehouse architecture', 'purple'],
    ['03', 'AI Data Engineer', 'resume/ai-data-engineer/', 'Enterprise AI ingestion, vector readiness & governed data', 'cyan'],
    ['04', 'Analytics / Fabric', 'resume/analytics-engineer/', 'Microsoft Fabric, Direct Lake & governed BI analytics', 'emerald'],
  ];
  const sequence = [
    ['1', 'Phase 1', 'Lakehouse & Delta', 'Medallion Bronze/Silver/Gold across 5TB+ data with PySpark CDC sequencing and Iceberg / UniForm.', 'experience/', 'View experience', 'blue'],
    ['2', 'Phase 2', 'Microsoft Fabric', 'Zero-copy Direct Lake semantic models over OneLake shortcuts with F64 25 GB memory guardrails.', 'resume/analytics-engineer/', 'Open Fabric résumé', 'cyan'],
    ['3', 'Phase 3', 'Cloud FinOps', 'Reduced latency by 40% via ADF DIU sizing (32 to 8 DIUs), IR tuning, and Parquet compaction.', 'resume/azure-data-engineer/', 'Open Azure résumé', 'purple'],
    ['4', 'Phase 4', 'DataOps & Governance', 'ODCS data contracts, Purview lineage, GDPR sovereignty, and 4-stage Azure DevOps YAML CI/CD.', 'resume/devops-engineer/', 'Open DataOps résumé', 'emerald'],
  ];
  return `<header class="workspace-header hero">
  <div class="workspace-badges">
    <span class="workspace-pill"><span class="pulse-dot" aria-hidden="true"></span> Career &amp; Résumé Workspace</span>
    <a class="workspace-chip" href="resume/">9 Tailored Résumés · 8 Career Tracks →</a>
  </div>
  <div class="hero-main">
    <div>
      <p class="kicker">${html(profile.name)}</p>
      <h1>${html(profile.identity)}</h1>
      <p class="hero-summary">${html(profile.summary)}</p>
    </div>
    <div class="hero-actions">${link('resume/', 'Browse 9 résumés', 'class="button primary"')}${link('search/', 'Search portfolio', 'class="button secondary"')}</div>
  </div>
</header>
<div class="dashboard-split">
  <section class="surface-panel" aria-labelledby="editions-title">
    <div class="section-heading"><div><h2 id="editions-title">Choose a résumé edition</h2><p>Start with the general résumé or a role-focused edition in FlowCV two-page format.</p></div>${link('resume/', 'All 9 editions →')}</div>
    <div class="goal-grid">${editions.map(([num, title, href, desc, tone]) =>
      `<a class="goal-tile tone-${tone}" href="${href}"><span class="goal-num">${num}</span><div><strong>${html(title)}</strong><span>${html(desc)}</span></div></a>`).join('')}
    </div>
  </section>
  <aside class="surface-panel spotlight-panel" aria-label="Career impact">
    <div>
      <span class="spotlight-kicker">Verified Career Scope</span>
      <h3>8+ years across EU banking &amp; enterprise Azure</h3>
      <p>Lead Data Engineer at TCS (5+ squad leadership, Q4 2024 Netherlands cutover), LTIMindtree, and Infosys.</p>
    </div>
    <div class="spotlight-footer"><span>5TB+ · 40% FinOps · 99.9% SLA</span>${link('experience/', 'Full history →')}</div>
  </aside>
</div>
<section class="section" aria-labelledby="pillars-title">
  <div class="section-heading"><div><h2 id="pillars-title">Core architectural capabilities</h2><p>Four production domains backed by delivery metrics and Microsoft certifications.</p></div>${link('skills/', '258 skills →')}</div>
  <div class="grid phase-grid">${sequence.map(([num, phase, title, desc, href, cta, tone]) =>
    `<article class="card phase-card tone-${tone}"><div class="phase-top"><span class="phase-badge">${num}</span><span class="phase-label">${phase}</span></div><h3>${html(title)}</h3><p>${html(desc)}</p><div class="phase-foot">${link(href, cta + ' →')}</div></article>`).join('')}
  </div>
</section>
<div class="dashboard-split">
  <section class="surface-panel" aria-labelledby="tracks-title">
    <div class="section-heading"><div><h2 id="tracks-title">Explore all eight career tracks</h2><p>Direct access to role competencies, interview guides, and tailored résumés.</p></div>${link('roles/', 'All 8 tracks →')}</div>
    <div class="tile-grid">${roles.map((role) =>
      `<a class="quick-tile" data-accent="${role.accent}" href="${route('roles', role.id)}"><strong>${html(role.name)}</strong><span>${html(role.headline)}</span></a>`).join('')}
    </div>
  </section>
  <aside class="surface-panel spotlight-panel" aria-label="Job description matcher">
    <div>
      <span class="spotlight-kicker">Local Privacy Tool</span>
      <h3>Compare a job description</h3>
      <p>Paste a role description to match requirements against documented skills and experience. Text stays in your browser.</p>
    </div>
    <div class="spotlight-footer"><span>Zero server uploads</span>${link('match/', 'Open job matcher →')}</div>
  </aside>
</div>`;
}

function rolePage(data, role) {
  const root = '../../';
  const history = data.history.experience.filter((row) => role.experience.includes(row.id));
  const variant = data.resume.variants[role.id];
  const roleCerts = variant.credentials.map((id) => `${data.resume.credentialNames[id]} (${id.toUpperCase()})`);
  const interview = role.interview.map(({ question, outline }) => `<details><summary>${html(question)}</summary><p>${html(outline)}</p></details>`).join('');
  const matrix = Object.entries(role.groups).map(([group, ids]) =>
    `<details class="matrix-group"><summary>${html(group)} <span>${ids.length} skills</span></summary><div class="skill-grid">${ids.map((id) => skillCard(data.skills.find((skill) => skill.id === id), root, role)).join('')}</div></details>`).join('');
  return header(role.name, role.headline)
    + `<p class="lede">${html(role.summary)}</p><p>${html(role.description)}</p><div class="hero-actions">${link(root + route('resume', role.id), 'Open role résumé', `class="button primary" ${newTab}`)}${link(root + `match/?role=${role.id}`, 'Match a job description', 'class="button secondary"')}${link(root + route('recruiter', role.id), 'Open recruiter brief', 'class="button secondary"')}</div>`
    + `<div class="role-overview-grid">${section('Responsibilities', items(role.responsibilities), 'overview-card')}${section('Certifications & study paths', `<h3>Relevant credentials</h3>${items(roleCerts)}<h3>Target certification paths</h3><ul>${role.certificationTargets.map(({ name, url }) => `<li>${link(url, name)}</li>`).join('')}</ul>`, 'overview-card')}</div>`
    + section('Competency matrix', `<p>Core and complementary skills for this target track.</p>${matrix}`)
    + section('Professional timeline', history.map((row) => employmentDetails(row, data.resume)).join('') + `<p>${link(root + 'experience/', 'View full experience')}</p>`)
    + section('Interview preparation', interview)
    + section('Learning roadmap', items(role.roadmap, 'ol') + `<p><strong>Development priority:</strong> ${html(role.gap)}</p>`)
    + section('LinkedIn draft', role.linkedin.headlines.map((line) => copyBlock(line, 'Copy LinkedIn headline')).join('') + copyBlock(role.linkedin.about, 'Copy LinkedIn About'));
}

function recruiterRole(data, role, variant) {
  const root = '../../';
  const currentVariant = data.resume.variants[role.id];
  const employment = data.history.experience.filter(({ id }) => role.experience.includes(id));
  const roleCerts = currentVariant.credentials.map((id) => `${data.resume.credentialNames[id]} (${id.toUpperCase()})`);
  return header('Hiring for ' + role.name, variant.summary)
    + `<div class="hero-actions">
      ${link(root + route('resume', role.id), 'View résumé', 'class="button primary"')}
      ${link(root + route('resume', role.id) + 'resume.pdf', 'Download PDF', 'class="button secondary" download')}
      ${link(data.profile.linkedin, 'Contact on LinkedIn', 'class="button secondary"')}</div>`
    + section('Relevant competencies', items(currentVariant.competencies))
    + section('Key accomplishments', items(resumeWork(data.resume, role.id)))
    + (employment.length ? section('Career history', employment.map((row) => employmentDetails(row, data.resume)).join('')) : '')
    + (roleCerts.length ? section('Certifications', items(roleCerts)) : '')
    + `<p>${link(root + route('roles', role.id), 'Explore the competency matrix and interview questions')}</p>`;
}

function resumeLine(value, emphasize) {
  if (!emphasize) return html(value);
  const colon = value.indexOf(': ');
  const dash = value.indexOf(' — ');
  if (colon > 0 && (dash === -1 || colon < dash)) {
    return `<strong>${html(value.slice(0, colon + 1))}</strong>${html(value.slice(colon + 1))}`;
  }
  return dash > 0
    ? `<strong>${html(value.slice(0, dash))}</strong>${html(value.slice(dash))}`
    : html(value);
}

export function resumePage(variant, root, allVariants = []) {
  const list = (values, emphasize = false) => `<ul>${values.map((value) => `<li>${resumeLine(value, emphasize)}</li>`).join('')}</ul>`;
  const switcher = allVariants.length ? `<nav class="resume-switcher" aria-label="Switch résumé edition">${allVariants.map((item) =>
    link(root + route('resume', item.id), item.id === 'general' ? 'General' : item.label, item.id === variant.id ? 'aria-current="page"' : '')).join('')}</nav>` : '';
  const blocks = variant.sections.map(([title, values, type]) => {
    let body;
    if (type === 'groups') {
      body = values.map(({ heading, employer, nested, detail, bullets, url }) => {
        const separator = !nested ? heading.indexOf(', ') : -1;
        const headingText = separator > 0
          ? `${html(heading.slice(0, separator + 2))}<em>${html(heading.slice(separator + 2))}</em>`
          : html(heading);
        return `${employer ? `<h3 class="resume-employer">${html(employer)}</h3>` : ''}
          <div class="resume-group${nested ? ' resume-nested' : ''}">
          <div class="resume-job-heading"><h3>${headingText}</h3>${detail ? `<p>${detail.split('\n').map((line) => `<span>${html(line)}</span>`).join('')}</p>` : ''}</div>
          ${bullets.length ? list(bullets, title === 'Professional Experience') : ''}${url ? `<p class="resume-project-link">${link(url, url)}</p>` : ''}</div>`;
      }).join('');
    } else if (type === 'credentials' || type === 'skills') {
      body = `<div class="resume-grid resume-grid-${type}">${values.map((value) => {
        const separator = value.indexOf(' — ');
        return `<div><strong>${html(value.slice(0, separator))}</strong><p>${html(value.slice(separator + 3))}</p></div>`;
      }).join('')}</div>`;
    } else if (type === 'prose') {
      body = `<p class="resume-skills-prose">${values.map((value) => {
        const separator = value.indexOf(' — ');
        return separator > 0
          ? `<strong>${html(value.slice(0, separator))}</strong>${html(value.slice(separator))}`
          : html(value);
      }).join(' ')}</p>`;
    } else if (type === 'inline') {
      body = `<p class="resume-inline-list">${values.map((value) => {
        const separator = value.indexOf(' — ');
        return separator > 0
          ? `<strong>${html(value.slice(0, separator))}</strong>${html(value.slice(separator, separator + 3))}<em>${html(value.slice(separator + 3))}</em>`
          : `<strong>${html(value)}</strong>`;
      }).join(' · ')}</p>`;
    } else {
      body = values.map((value) => `<p>${html(value)}</p>`).join('');
    }
    return `<section class="resume-section${title === variant.pageBreakBefore ? ' resume-page-break' : ''}">
      <h2>${html(title)}</h2>${body}</section>`;
  }).join('');
  return `${switcher}<div class="resume-tools" role="group" aria-label="Résumé download and print options">
  ${resumeFormats(root, variant.id)}<button type="button" data-print class="quiet">Print résumé</button></div>
<article class="resume-sheet">
<header class="resume-heading"><div class="resume-title-line"><h1>${html(variant.name)}</h1><p class="resume-headline">${html(variant.headline)}</p></div>
<div class="download-links resume-contact">${variant.contact.map(({ label, url }) => link(url, label)).join('')}<span>${html(variant.location)}</span></div></header>
<section class="resume-section resume-summary"><h2>Professional Summary</h2>${list(variant.summaryBullets)}</section>
${blocks}
</article>`;
}

export function pages(data, variants, recruiter) {
  const { profile, roles, skills } = data;
  const roleChoices = labels(roles);
  const result = [];
  const add = (path, title, description, body, accent) => result.push({ path, title, description, body, accent });
  add('', profile.identity, profile.summary, home(data));
  add('experience/', 'Professional experience', 'Review career history and enterprise delivery outcomes.', experiencePage(data));
  add('privacy/', 'Privacy', 'How the portfolio handles job descriptions, browser preferences and external links.', privacyPage());
  add('changelog/', 'Changelog', 'Review major portfolio releases.', changelogPage());
  const knowledge = knowledgePages();
  result.push(...knowledge);
  add('roles/', 'Career tracks', 'Explore eight data, cloud and AI engineering career tracks.',
    header('Career tracks', 'Explore skills, interview preparation, and résumés for each specialization.')
    + ['primary', 'specialization'].map((priority) => section(priority === 'primary' ? 'Primary tracks' : 'Additional specializations',
      `<div class="grid role-grid">${roles.filter((role) => role.priority === priority).map((role) => roleCard(role, '../')).join('')}</div>`)).join(''));
  for (const role of roles) add(route('roles', role.id), role.name, role.summary, rolePage(data, role), role.accent);
  add('skills/', 'Skills explorer', 'Search competencies and inspect the evidence behind each skill.',
    header('Skills explorer', 'Search engineering competencies, aliases, and supporting evidence.')
    + controls('Search skills', select('role', 'Track', roleChoices) + select('evidence', 'Evidence', evidenceChoices(skills)))
    + `<div class="skill-grid" data-filter-list>${[...skills].sort((a, b) => a.name.localeCompare(b.name, 'en')).map((skill) => skillCard(skill, '../')).join('')}</div>`);
  add('resume/', 'Résumés', 'Read the general résumé or one of eight role-specific editions.',
    header('Résumés', 'Choose the general résumé or an edition tailored to a role. Open the full version or download PDF and editable Word files.')
    + `<div class="grid resume-index">${variants.map((variant) => {
      const url = '../' + route('resume', variant.id);
      const downloads = `<ul class="download-links"><li>${link(url + 'resume.pdf', 'PDF', `download="${resumeFilename(variant.id, 'pdf')}" aria-label="${html(variant.label)} PDF"`)}</li>
        <li>${link(url + 'resume.docx', 'DOCX', `download="${resumeFilename(variant.id, 'docx')}" aria-label="${html(variant.label)} DOCX"`)}</li></ul>`;
      return card(variant.label, url, variant.summary, variant.positioning, downloads, `data-accent="${variant.accent}"`, newTab);
    }).join('')}</div>`);
  for (const variant of variants) add(route('resume', variant.id), `${variant.label} résumé`.replace('résumé résumé', 'résumé'), variant.summary, resumePage(variant, '../../', variants), variant.accent);
  add('blog/', 'Technical writing', 'Explore technical articles and the Modern Data Engineer learning portal.',
    header('Technical writing', 'Architecture articles and engineering deep dives from the portfolio.')
    + section('Articles', `<div class="grid">${knowledge.map((article) => card(article.title, '../' + article.path, article.description, 'Article')).join('')}</div>`)
    + section('Learning portal', `<p>${link(profile.writing, 'Modern Data Engineer')}</p>`));
  add('contact/', 'Contact', 'Connect with Santosh Jammi for engineering work and open-source collaboration.',
    header('Contact', 'Connect about data platforms, automated delivery, and AI data infrastructure.')
    + `<div class="hero-actions">${link(profile.linkedin, 'Connect on LinkedIn', 'class="button primary"')}${link(profile.github, 'View GitHub profile', 'class="button secondary"')}</div>`
    + section('Recruiter and collaboration kit', `<p>${link('../recruiter/', 'View headlines, About drafts, and introduction templates')}</p>`));
  add('recruiter/', 'Recruiter kit', 'Copy role-specific LinkedIn drafts and introduction templates.',
    header('Recruiter kit', 'Review experience, find the right résumé and explore role-specific briefs.')
    + `<div class="hero-actions">${link('../experience/', 'View experience', 'class="button primary"')}${link('../resume/', 'Browse résumés', 'class="button secondary"')}${link(profile.linkedin, 'Contact on LinkedIn', 'class="button secondary"')}</div>`
    + section('Professional identity', copyBlock(recruiter.umbrella, 'Copy umbrella headline') + copyBlock(profile.about, 'Copy umbrella About'))
    + section('Introductions', Object.entries(recruiter.messages).map(([name, value]) => `<h3>${html(name)}</h3>${copyBlock(value, `Copy ${name}`)}`).join(''))
    + section('Technical post ideas', items(recruiter.posts))
    + section('Recruiter briefs by role', `<div class="grid role-grid">${roles.map((role) =>
      card(role.name, role.id + '/', role.headline, '')).join('')}</div>`));
  for (const role of roles) {
    const variant = variants.find(({ id }) => id === role.id);
    add(route('recruiter', role.id), role.name + ' recruiter brief', variant.summary, recruiterRole(data, role, variant), role.accent);
  }
  add('search/', 'Search the portfolio', 'Search role pages, skills, articles and résumés.',
    header('Search the portfolio', 'Find experience, a track, skill, or résumé.')
    + controls('Search the portfolio', '')
    + `<div class="grid" data-filter-list>${card('Professional experience', '../experience/', 'Career history and enterprise outcomes in data platforms and DataOps.', '', '', 'data-filter-item')}${knowledge
      .map(({ path, title, description }) => card(title, '../' + path, description, '', '', 'data-filter-item')).join('')}
      ${roles.map((role) => roleCard(role, '../')).join('')}${variants.map((variant) => card(variant.label, '../' + route('resume', variant.id), variant.summary, 'Résumé', '', 'data-filter-item', newTab)).join('')}${skills.map((skill) => skillCard(skill, '../')).join('')}</div>`);
  add('match/', 'Job description matcher', 'Compare requirements with documented engineering skills on this device.',
    header('Job description matcher', 'Compare role requirements against documented engineering skills and experience. Pasted job descriptions stay in your browser.')
    + `<form id="match-form" class="match-form"><fieldset disabled>${select('target', 'Target track', [['auto', 'Suggest a track automatically'], ...roleChoices]).replace('<option value="">All</option>', '')}
<label>Job description<textarea name="description" rows="10" maxlength="30000" required placeholder="Paste the role responsibilities and qualifications"></textarea></label>
<button class="button primary" type="submit">Compare requirements</button></fieldset><p id="match-status" role="status"></p></form><div id="match-results"></div><noscript><p>Enable JavaScript to compare requirements locally.</p></noscript>`);
  return result;
}
