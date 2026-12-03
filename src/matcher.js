const categories = {
  required: /\b(must have|required|requirements|minimum|essential|qualifications)\b/i,
  preferred: /\b(preferred|nice to have|bonus|desirable|a plus)\b/i,
  responsibilities: /\b(responsibilit(?:y|ies)|what you.ll do|duties|role overview)\b/i,
  seniority: /\b(?:\d+\+?\s*(?:[-–]\s*\d+\s*)?years?\b|senior|staff|principal|lead engineer|entry.level|mid.level)\b/i,
  platforms: /\b(azure|aws|gcp|google cloud|databricks|kubernetes|snowflake|microsoft fabric|on.premises)\b/i,
  expectations: /\b(lead(?:ing|ership)?|mentor(?:ing)?|stakeholder|on.call|ownership|architect(?:ure)?|operat(?:e|ing)|design|partner)\b/i,
};

const normalized = (text) => text.normalize('NFKC').toLowerCase().replace(/[‐‑‒–—]/g, '-');
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termPattern = (term) => escaped(normalized(term)).replace(/[\s-]+/g, '[\\s-]+');

export function skillPattern(name) {
  return new RegExp(`(?:^|[^\\p{L}\\p{N}_])${termPattern(name)}(?=$|[^\\p{L}\\p{N}_])`, 'u');
}

export function analyze(description, roleId, data) {
  const role = data.roles.find(({ id }) => id === roleId);
  if (!role || typeof description !== 'string' || !description.trim()) return null;
  const groups = { required: [], preferred: [], responsibilities: [], seniority: [], platforms: [], expectations: [] };
  const found = new Map();
  const unknown = [];
  const compiled = data.skills.map((skill) => ({ skill, patterns: [skill.name, ...skill.aliases].map(skillPattern) }));
  let heading = 'required';
  for (const raw of description.slice(0, 30000).split(/\n+|;\s+|(?<=[.!?])\s+(?=[A-Z])/u)) {
    const line = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    const prefix = colon >= 0 ? line.slice(0, colon) : line;
    const candidate = ['preferred', 'responsibilities', 'required'].find((key) => categories[key].test(prefix));
    if (candidate && (colon >= 0 || prefix.split(/\s+/).length <= 4)) heading = candidate;
    const statement = colon >= 0 && candidate ? line.slice(colon + 1).trim() : line;
    if (!statement || (candidate && colon === -1 && /^(?:(?:minimum|preferred|required|basic)\s+)?(?:requirements|qualifications|responsibilities|skills|experience)$/i.test(line))) continue;
    const inline = categories.preferred.test(statement) ? 'preferred'
      : /\b(?:must have|required)\b/i.test(statement) ? 'required' : heading;
    groups[inline].push(statement);
    for (const key of ['seniority', 'platforms', 'expectations']) {
      if (categories[key].test(statement)) groups[key].push(statement);
    }
    const plain = normalized(statement);
    if (/\b(?:not required|no experience required|no requirement for)\b/i.test(statement)) {
      unknown.push(statement);
      continue;
    }
    const matches = compiled.filter(({ patterns }) => patterns.some((pattern) => pattern.test(plain)));
    for (const { skill } of matches) {
      const previous = found.get(skill.id);
      if (previous !== 'required') found.set(skill.id, inline);
    }
    if (!matches.length && inline !== 'responsibilities') unknown.push(statement);
  }
  const buckets = { demonstrated: [], partial: [], missing: [], developing: [] };
  const suggested = new Set();
  for (const [id, requirement] of found) {
    const skill = data.skills.find((entry) => entry.id === id);
    const roleEvidence = skill.projects.filter((projectId) => data.projects.some((project) =>
      project.id === projectId && project.evidence === 'implemented' && project.roles.includes(roleId)));
    const related = Object.hasOwn(skill.roles, roleId);
    const level = skill.evidence === 'professional' && related ? 'demonstrated'
      : skill.evidence === 'implemented' && roleEvidence.length && related ? 'demonstrated'
        : ['professional', 'implemented', 'research'].includes(skill.evidence) ? 'partial'
          : skill.evidence === 'developing' && related ? 'developing' : 'missing';
    buckets[level].push({ id, name: skill.name, requirement });
    if (level === 'demonstrated' || level === 'partial') roleEvidence.forEach((projectId) => suggested.add(projectId));
  }
  const projects = data.projects.filter((project) => suggested.has(project.id));
  return { role, groups, buckets, unknown, projects };
}
