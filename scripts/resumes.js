export function resumeWork(resume, id) {
  const variant = resume.variants[id];
  return variant.priorities.map((key) => variant.wording?.[key] ?? resume.highlights[key]);
}

export function resumeVariants({ profile, roles, projects, history, resume }) {
  const rows = [{ id: 'general', name: 'General résumé', accent: 'indigo' }, ...roles];
  const current = history.experience.find(({ id }) => id === resume.employment);
  const earlier = history.experience.filter(({ id }) => id !== resume.employment).flatMap((row) => {
    const roles = resume.earlierRoles[row.id] ?? [];
    return roles.map((job) => ({
      heading: job.title + ' — ' + row.organization,
      detail: [job.dates, job.location].join(' · '),
      bullets: job.bullets,
    }));
  });
  return rows.map((role) => {
    const selection = resume.variants[role.id];
    const references = selection.projects.map((id) => projects.find((project) => project.id === id));
    const evidence = references.map((project) => ({
      heading: project.name + ' — ' + (project.evidence === 'implemented' ? 'Tested local implementation' : 'Reference design'),
      bullets: resume.projectEvidence[project.id],
      url: new URL('case-studies/' + project.id + '/', profile.siteUrl).href,
    }));
    const professional = current ? [{
      heading: [current.title ?? resume.employmentTitle, current.organization].join(' — '),
      detail: [current.dates, resume.location].join(' · '),
      bullets: resumeWork(resume, role.id),
    }] : [];
    return {
      id: role.id, label: role.name, name: profile.name, summary: selection.summary, accent: role.accent,
      headline: role.id === 'general' ? resume.employmentTitle : role.name,
      positioning: selection.positioning,
      links: [profile.siteUrl, profile.github, profile.linkedin], location: resume.location,
      pageBreakBefore: 'Technical Skills',
      sections: [
        ['Professional Experience', [...professional, ...earlier], 'groups'],
        ['Certifications (self-reported)', selection.credentials.map((id) =>
          id.toUpperCase() + ' — ' + resume.credentialNames[id])],
        ['Technical Skills', selection.competencies, 'bullets'],
        ['Selected Projects', evidence, 'groups'],
        ['Languages', resume.languages],
        ['Education', [
          ...history.education.map((row) => [row.qualification, row.organization, row.dates].join(' — ')),
          ...(role.id === 'general' ? resume.earlierEducation : []),
        ]],
      ].filter(([, lines]) => lines.length),
    };
  });
}

export function resumeText({ name, headline, links, location, summary, sections }) {
  return [name, headline, ...links, location, '', 'Professional Summary', summary,
    ...sections.flatMap(([heading, values, type]) => ['', heading,
      ...type === 'groups' ? values.flatMap((group) => [group.heading, ...(group.detail ? [group.detail] : []), ...group.bullets, ...group.url ? [group.url] : []]) : values]), ''].join('\n');
}

export function resumeMarkdown({ name, headline, links, location, summary, sections }) {
  const escape = (value) => value.replace(/[\\`*_{}\[\]<>#~|]/g, '\\$&');
  const bullet = (line) => '- ' + escape(line);
  return [
    '# ' + escape(name), '', escape(headline), '', ...links.map((url) => '- <' + url + '>'), '', escape(location),
    '', '## Professional Summary', '', escape(summary),
    ...sections.flatMap(([heading, lines, type]) => [
      '', '## ' + escape(heading), '',
      ...type === 'groups' ? lines.flatMap((group) => [
        '### ' + escape(group.heading), '', ...(group.detail ? [escape(group.detail), ''] : []), ...group.bullets.map(bullet), ...group.url ? ['', '<' + group.url + '>'] : [], '',
      ]) : type === 'bullets' ? lines.map(bullet) : [lines.map(escape).join('\n\n')],
    ]), '',
  ].join('\n');
}
