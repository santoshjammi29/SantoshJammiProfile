export function professionalResume({ profile, history, resume }) {
  const experience = history.experience.map((row) => {
    const current = row.id === resume.employment;
    const earlier = resume.earlierRoles[row.id];
    const title = row.title ?? (current ? resume.employmentTitle : earlier?.title);
    return {
      text: [title, row.organization, row.dates].filter(Boolean).join(' — '),
      bullets: current ? resume.highlights : [earlier?.highlight].filter(Boolean),
    };
  });
  const education = history.education.map((row) => ({
    text: [row.qualification, row.organization, row.dates].join(' — '),
  }));
  const certifications = resume.certifications.map((id) => ({
    text: `${id.toUpperCase()} — ${resume.credentialNames[id]}`,
  }));

  return {
    name: profile.name,
    headline: resume.employmentTitle,
    summary: resume.summary,
    links: [profile.linkedin],
    sections: [
      ['Professional summary', [{ text: resume.summary }]],
      ['Professional experience', experience],
      ['Technical skills', [{ text: resume.skills }]],
      ['Microsoft certifications (self-reported)', certifications],
      ['Education', education],
    ].filter(([, entries]) => entries.length),
  };
}

export function resumeText({ name, headline, links, sections }) {
  return [name, headline, ...links, ...sections.flatMap(([title, entries]) =>
    ['', title, ...entries.flatMap(({ text, bullets = [] }) => [text, ...bullets])]), ''].join('\n');
}
