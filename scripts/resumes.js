export const resumeProvenance = 'Career history, results and listed credentials are self-reported. Portfolio projects are personal implementations.';

export function resumeVariants({ profile, roles, projects, history, resume }) {
  const rows = [{ id: 'general', name: 'General résumé', projects: projects.map(({ id }) => id) }, ...roles];
  const employment = history.experience.map((row) => [
    row.title ?? (row.id === resume.employment ? resume.employmentTitle : null), row.organization, row.dates,
  ].filter(Boolean).join(' — '));
  const current = history.experience.find(({ id }) => id === resume.employment);

  return rows.map((role) => {
    const { summary, competencies, priorities } = resume.variants[role.id];
    const references = role.projects.map((id) => projects.find((project) => project.id === id))
      .filter((project) => project?.evidence === 'implemented');
    const credentials = resume.certifications.map((id) => [id, resume.credentialNames[id]]);
    return {
      id: role.id, label: role.name, name: profile.name, summary,
      headline: role.id === 'general' ? resume.employmentTitle : role.name,
      links: [profile.github, profile.linkedin],
      sections: [
        ['Core competencies', competencies, true],
        ['Professional experience', employment],
        ...(current ? [[`Selected work at ${current.organization}`, priorities.map((id) => resume.highlights[id]), true]] : []),
        ['Selected personal engineering projects', (role.id === 'general' ? references : references.slice(0, 2)).map((project) => project.name + '. ' + project.summary), true],
        ['Microsoft certifications reported in source résumé', role.id === 'general'
          ? credentials.map(([id, credential]) => id.toUpperCase() + ' — ' + credential)
          : [credentials.map(([id]) => id.toUpperCase()).join(' · ')].filter(Boolean)],
        ['Education', history.education.map((row) => `${row.qualification} — ${row.organization} — ${row.dates}`)],
        ['Source note', [resumeProvenance]],
      ].filter(([, lines]) => lines.length),
    };
  });
}

export function resumeText({ name, headline, links, summary, sections }) {
  return [name, headline, ...links, '', 'Professional summary', summary,
    ...sections.flatMap(([heading, lines]) => ['', heading, ...lines]), ''].join('\n');
}

export function resumeMarkdown({ name, headline, links, summary, sections }) {
  const escape = (value) => value.replace(/[\\`*_{}\[\]<>#~|]/g, '\\$&');
  return [
    '# ' + escape(name), '', escape(headline), '', ...links.map((url) => '- <' + url + '>'),
    '', '## Professional summary', '', escape(summary),
    ...sections.flatMap(([heading, lines, list]) => [
      '', '## ' + escape(heading), '',
      ...(list ? lines.map((line) => '- ' + escape(line)) : [lines.map(escape).join('\n\n')]),
    ]), '',
  ].join('\n');
}
