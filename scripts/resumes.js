export function resumeWork(resume, id) {
  const selection = id ? resume.roleBriefs[id] : resume.overview;
  return selection.priorities.map((key) => selection.wording?.[key] ?? resume.highlights[key]);
}

export function publicResume({ profile, projects, history, resume }) {
  const current = history.experience.find(({ id }) => id === resume.employment);
  const earlier = history.experience.filter(({ id }) => id !== resume.employment).flatMap((row) => {
    const roles = resume.earlierRoles[row.id] ?? [];
    return roles.map((job, index) => ({
      heading: roles.length === 1 ? job.title + ' — ' + row.organization : job.title,
      ...(roles.length > 1 ? { employer: index === 0 ? row.organization : '', nested: true } : {}),
      detail: [job.dates, job.location].join('\n'),
      bullets: job.bullets,
    }));
  });
  const selection = resume.overview;
  const references = selection.projects.map((id) => projects.find((project) => project.id === id));
  const evidence = references.map((project) => ({
    heading: project.name + ' — ' + (project.evidence === 'implemented' ? 'Tested local implementation' : 'Reference design'),
    bullets: resume.projectEvidence[project.id],
    url: new URL('case-studies/' + project.id + '/', profile.siteUrl).href,
  }));
  const professional = current ? [{
    heading: [current.title ?? resume.employmentTitle, current.organization].join(' — '),
    detail: [current.dates, resume.location].join('\n'),
    bullets: resumeWork(resume),
  }] : [];
  const links = [profile.siteUrl, profile.github, profile.linkedin];
  const contact = ['Portfolio', 'GitHub', 'LinkedIn'].map((label, index) => ({ label, url: links[index] }));
  return {
    name: profile.name, summary: selection.summary, headline: resume.employmentTitle,
    links, contact, location: resume.location,
    summaryBullets: selection.summary.split(/(?<=[.!?]) (?=[A-Z])/),
    pageBreakBefore: 'Technical Skills',
    sections: [
      ['Professional Experience', [...professional, ...earlier], 'groups'],
      ['Certifications (self-reported)', resume.certifications.map((id) =>
        resume.credentialNames[id] + ' — ' + id.toUpperCase()), 'credentials'],
      ['Technical Skills', selection.competencies, 'skills'],
      ['Selected Projects', evidence, 'groups'],
      ['Languages', resume.languages],
      ['Education', [
        ...history.education.map((row) => [row.qualification, row.organization, row.dates].join(' — ')),
        ...resume.earlierEducation,
      ]],
    ].filter(([, lines]) => lines.length),
  };
}

export function resumeText({ name, headline, links, location, summaryBullets, sections }) {
  return [name, headline, ...links, location, '', 'Professional Summary', ...summaryBullets,
    ...sections.flatMap(([heading, values, type]) => ['', heading,
      ...type === 'groups' ? values.flatMap((group) => [...(group.employer ? [group.employer] : []), group.heading, ...(group.detail ? [group.detail] : []), ...group.bullets, ...group.url ? [group.url] : []]) : values]), ''].join('\n');
}
