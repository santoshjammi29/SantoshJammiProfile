export const resumeProvenance = 'Career history, results and listed credentials are self-reported. Portfolio projects are personal implementations or labeled reference designs.';

export function resumeVariants({ profile, roles, projects, history, resume }) {
  const rows = [{ id: 'general', name: 'General résumé', accent: 'indigo' }, ...roles];
  const employment = history.experience.map((row) => [
    row.title ?? (row.id === resume.employment ? resume.employmentTitle : null), row.organization, row.dates,
  ].filter(Boolean).join(' — '));
  const current = history.experience.find(({ id }) => id === resume.employment);

  return rows.map((role) => {
    const general = role.id === 'general';
    const selection = resume.variants[role.id];
    const work = current ? selection.priorities.map((id) => resume.highlights[id]) : [];
    const additional = general ? work.slice(6) : [];
    const engineeringFocus = 'Engineering focus';
    const additionalWork = 'Additional professional work';
    const references = selection.projects.map((id) => projects.find((project) => project.id === id));
    const projectDescriptions = references.map((project) => {
      const maturity = project.evidence === 'implemented' ? 'Tested local implementation.' : 'Reference design.';
      return [project.name + ' — ' + maturity, project.summary, project.result].join(' ');
    });
    return {
      id: role.id, label: role.name, name: profile.name, summary: selection.summary, accent: role.accent,
      headline: general ? resume.employmentTitle : role.name,
      positioning: selection.positioning,
      links: [profile.siteUrl, profile.github, profile.linkedin],
      pageBreakBefore: additional.length ? additionalWork : engineeringFocus,
      sections: [
        ['Core competencies', selection.competencies, true],
        ['Professional experience', employment],
        ['Selected work at ' + current?.organization, general ? work.slice(0, 6) : work, true],
        [additionalWork, additional, true],
        [engineeringFocus, selection.scope, true],
        ['Selected personal engineering projects', projectDescriptions, true],
        ['Microsoft certifications reported in source résumé', resume.certifications.map((id) =>
          id.toUpperCase() + ' — ' + resume.credentialNames[id])],
        ['Education', history.education.map((row) => [row.qualification, row.organization, row.dates].join(' — '))],
        ['Source note', [resumeProvenance]],
      ].filter(([, lines]) => lines.length),
    };
  });
}

export function resumeText({ name, headline, positioning, links, summary, sections }) {
  return [name, headline, positioning, ...links, '', 'Professional summary', summary,
    ...sections.flatMap(([heading, lines]) => ['', heading, ...lines]), ''].join('\n');
}

export function resumeMarkdown({ name, headline, positioning, links, summary, sections }) {
  const escape = (value) => value.replace(/[\\`*_{}\[\]<>#~|]/g, '\\$&');
  return [
    '# ' + escape(name), '', escape(headline), '', escape(positioning), '', ...links.map((url) => '- <' + url + '>'),
    '', '## Professional summary', '', escape(summary),
    ...sections.flatMap(([heading, lines, list]) => [
      '', '## ' + escape(heading), '',
      ...(list ? lines.map((line) => '- ' + escape(line)) : [lines.map(escape).join('\n\n')]),
    ]), '',
  ].join('\n');
}
