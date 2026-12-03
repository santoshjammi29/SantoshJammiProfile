export function resumeWork(resume, id) {
  const variant = resume.variants[id];
  return variant.priorities.map((key) => variant.wording?.[key] ?? resume.highlights[key]);
}

export function resumeVariants({ profile, roles, history, resume }) {
  const rows = [{ id: 'general', name: 'General résumé', accent: 'indigo' }, ...roles];
  const current = history.experience.find(({ id }) => id === resume.employment);
  const earlier = history.experience.filter(({ id }) => id !== resume.employment).flatMap((row) => {
    const items = resume.earlierRoles[row.id] ?? [];
    return items.map((job, index) => ({
      heading: items.length === 1 ? job.title + ', ' + row.organization : job.title,
      ...(items.length > 1 ? { employer: index === 0 ? row.organization : '', nested: true } : {}),
      detail: [job.dates, job.location].join('\n'),
      bullets: job.bullets,
    }));
  });
  const education = [
    ...history.education.map((row) => ({
      heading: row.qualification + ', ' + row.organization,
      detail: [row.dates, 'Visakhapatnam, India'].join('\n'),
      bullets: [],
    })),
    ...resume.earlierEducation.map((row) => ({
      heading: row.qualification + ', ' + row.organization,
      detail: [row.dates, row.location].join('\n'),
      bullets: [],
    })),
  ];
  return rows.map((role) => {
    const variant = resume.variants[role.id];
    const professional = current ? [{
      heading: [current.title ?? resume.employmentTitle, current.organization].join(', '),
      detail: [current.dates, resume.location].join('\n'),
      bullets: resumeWork(resume, role.id),
    }] : [];
    const links = [profile.siteUrl, profile.github, profile.linkedin];
    const contact = ['Portfolio', 'GitHub', 'LinkedIn'].map((label, index) => ({ label, url: links[index] }));
    return {
      id: role.id, label: role.name, name: profile.name, summary: variant.summary, accent: role.accent,
      headline: role.id === 'general' ? resume.employmentTitle : role.name,
      positioning: variant.positioning,
      links, contact, location: resume.location,
      summaryBullets: variant.summary.split(/(?<=[.!?]) (?=[A-Z])/),
      pageBreakBefore: 'Skills',
      sections: [
        ['Professional Experience', [...professional, ...earlier], 'groups'],
        ['Certifications', variant.credentials.map((id) =>
          resume.credentialNames[id] + ' — ' + id.toUpperCase().replace('-', ' ')), 'credentials'],
        ['Skills', variant.skillsSummary, 'prose'],
        ['Technical Skills', variant.competencies, 'skills'],
        ['Languages', resume.languages, 'inline'],
        ['Education', education, 'groups'],
      ].filter(([, lines]) => lines.length),
    };
  });
}

export function resumeText({ name, headline, links, location, summaryBullets, sections }) {
  return [name, headline, ...links, location, '', 'Professional Summary', ...summaryBullets,
    ...sections.flatMap(([heading, values, type]) => ['', heading,
      ...type === 'groups' ? values.flatMap((group) => [...(group.employer ? [group.employer] : []), group.heading, ...(group.detail ? [group.detail] : []), ...group.bullets, ...group.url ? [group.url] : []]) : values]), ''].join('\n');
}

export function resumeMarkdown({ name, headline, contact, location, summaryBullets, sections }) {
  const escape = (value) => value.replace(/[\\`*_{}\[\]<>#~|]/g, '\\$&');
  const bullet = (line) => '- ' + escape(line);
  return [
    '# ' + escape(name), '', escape(headline), '', ...contact.map(({ label, url }) => '- [' + label + '](' + url + ')'), '', escape(location),
    '', '## Professional Summary', '', ...summaryBullets.map(bullet),
    ...sections.flatMap(([heading, lines, type]) => [
      '', '## ' + escape(heading), '',
      ...type === 'groups' ? lines.flatMap((group) => [
        ...(group.employer ? ['**' + escape(group.employer) + '**', ''] : []), '### ' + escape(group.heading), '', ...(group.detail ? [escape(group.detail), ''] : []), ...group.bullets.map(bullet), ...group.url ? ['', '<' + group.url + '>'] : [], '',
      ]) : ['skills', 'credentials'].includes(type) ? lines.map(bullet) : type === 'prose' ? [lines.map(escape).join(' ')] : [lines.map(escape).join(' · ')],
    ]), '',
  ].join('\n');
}
