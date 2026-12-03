export const resumeProvenance = 'Career history, results and listed credentials are self-reported. Portfolio projects are personal implementations.';

export function resumeVariants({ profile, roles, projects, history, resume }) {
  const rows = [{ id: 'general', name: 'General résumé', projects: projects.map(({ id }) => id) }, ...roles];
  const employment = history.experience.map((row) => [
    row.title ?? (row.id === resume.employment ? resume.employmentTitle : null), row.organization, row.dates,
  ].filter(Boolean).join(' — '));
  const current = history.experience.find(({ id }) => id === resume.employment);

  return rows.map((role) => {
    const { summary, competencies, priorities } = resume.variants[role.id];
    const highlights = [...new Set([...priorities, ...Object.keys(resume.highlights)])];
    const references = role.projects.map((id) => projects.find((project) => project.id === id))
      .filter((project) => project?.evidence === 'implemented');
    return {
      id: role.id, label: role.name, name: profile.name, summary,
      headline: role.id === 'general' ? resume.employmentTitle : role.name,
      links: [profile.github, profile.linkedin],
      sections: [
        ['Core competencies', competencies, true],
        ['Professional experience', employment],
        ...(current ? [[`Selected work at ${current.organization}`, highlights.map((id) => resume.highlights[id]), true]] : []),
        ['Microsoft certifications reported in source résumé', resume.certifications.map((id) => {
          const credential = resume.credentialNames[id];
          return `${id.toUpperCase()} — ${credential}`;
        })],
        ['Education', history.education.map((row) => `${row.qualification} — ${row.organization} — ${row.dates}`)],
        ['Selected personal engineering projects', references.map((project) => `${project.name}. ${project.summary}`), true],
        ['Source note', [resumeProvenance]],
      ].filter(([, lines]) => lines.length),
    };
  });
}

export function resumeText({ name, headline, links, summary, sections }) {
  return [name, headline, ...links, '', 'Professional summary', summary,
    ...sections.flatMap(([heading, lines]) => ['', heading, ...lines]), ''].join('\n');
}
