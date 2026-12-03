import { existsSync, readFileSync, readdirSync } from 'node:fs';
import Ajv from 'ajv';

export const roleOrder = [
  'senior-data-engineer', 'devops-engineer', 'databricks-engineer', 'ai-data-engineer',
  'azure-data-engineer', 'data-platform-engineer', 'analytics-engineer', 'data-architect',
];

export const evidenceLabels = {
  professional: 'Verified professional experience',
  implemented: 'Implemented project',
  research: 'Research and documentation',
  developing: 'Currently developing',
  unverified: 'Unverified',
};

export const repoFile = (name) => new URL(`../${name}`, import.meta.url);
const read = (file) => JSON.parse(readFileSync(repoFile(file), 'utf8'));
const ajv = new Ajv({ allErrors: true });

function checked(name, value) {
  const validate = ajv.getSchema(name) ?? ajv.addSchema(read(`schemas/${name}.json`), name).getSchema(name);
  if (!validate(value)) throw new Error(`${name}: ${ajv.errorsText(validate.errors)}`);
  return value;
}

function index(rows, name) {
  const map = new Map(rows.map((row) => [row.id, row]));
  if (map.size !== rows.length) throw new Error(`Duplicate ID in ${name}`);
  return map;
}

function requireRefs(ids, rows, source, accepts = () => true) {
  for (const id of ids) {
    if (!rows.has(id) || !accepts(rows.get(id))) throw new Error(`${source}: invalid reference ${id}`);
  }
}

export function siteUrl(raw) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('Set SITE_URL to a clean HTTPS deployment URL.');
  }
  return url.href.endsWith('/') ? url.href : `${url.href}/`;
}

function safeUrl(raw) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid public evidence URL');
  return url.href;
}

export function validateContent(data) {
  const profile = checked('profile', data.profile);
  const history = checked('history', data.history);
  const resume = checked('resume', data.resume);
  const projects = index(checked('projects', data.projects), 'projects');
  const skills = index(checked('skills', data.skills), 'skills');
  const roles = index(data.roles.map((value) => checked('role', value)), 'roles');
  const experience = index(history.experience, 'experience');
  const credentials = index(history.certifications, 'credentials');
  requireRefs([resume.employment], experience, 'résumé employment');
  requireRefs(Object.keys(resume.earlierRoles), experience, 'résumé employment history',
    (row) => row.id !== resume.employment);
  requireRefs(resume.certifications, credentials, 'résumé certifications');
  const highlights = new Map(Object.entries(resume.highlights));
  for (const id of ['general', ...roleOrder]) {
    if (!resume.variants[id]) throw new Error(`Missing résumé data for ${id}`);
    const selection = resume.variants[id];
    requireRefs(selection.priorities, highlights, id + ' résumé priorities');
    const selectedHighlights = new Map(selection.priorities.map((key) => [key, resume.highlights[key]]));
    requireRefs(Object.keys(selection.wording ?? {}), selectedHighlights, id + ' résumé wording');
    requireRefs(selection.credentials, credentials, id + ' résumé credentials',
      (credential) => resume.certifications.includes(credential.id));
    requireRefs(selection.projects, projects, id + ' résumé projects', (project) => (
      project.public && ['implemented', 'research'].includes(project.evidence)
      && (id === 'general' || project.roles.includes(id)) && Object.hasOwn(resume.projectEvidence, project.id)
    ));
  }
  index(history.education, 'education');
  index(history.achievements, 'achievements');
  if (roleOrder.some((id) => !roles.has(id))) throw new Error('All eight distinct roles are required.');
  for (const raw of [profile.github, profile.linkedin, profile.writing]) safeUrl(raw);
  siteUrl(profile.siteUrl);
  for (const row of [...history.certifications, ...history.achievements]) {
    if (row.public && row.verification !== 'verified') throw new Error(`${row.id}: public credential or achievement needs verification`);
    if (row.verification === 'verified' && !row.url) throw new Error(`${row.id}: missing verification URL`);
    if (row.url) safeUrl(row.url);
  }
  for (const role of roles.values()) {
    role.certificationTargets.forEach(({ url }) => safeUrl(url));
    requireRefs(role.projects, projects, role.id, (p) => p.public && p.roles.includes(role.id));
    requireRefs(role.experience, experience, role.id);
    requireRefs(role.credentials, credentials, role.id);
    requireRefs(Object.values(role.groups).flat(), skills, role.id, (s) => s.public && Boolean(s.roles[role.id]));
    if (new Set(Object.values(role.groups).flat()).size !== Object.values(role.groups).flat().length) {
      throw new Error(`${role.id}: duplicate skill in matrix`);
    }
  }
  for (const project of projects.values()) {
    requireRefs(project.roles, roles, project.id);
    if (project.public && !['implemented', 'research', 'developing'].includes(project.evidence)) {
      throw new Error(`${project.id}: unsupported public project evidence`);
    }
    if (project.evidence === 'implemented' && (!project.source || !existsSync(repoFile(`labs/${project.source}`)))) {
      throw new Error(`${project.id}: missing executable source`);
    }
    if (project.benchmark && !existsSync(repoFile(`labs/${project.benchmark}`))) {
      throw new Error(`${project.id}: missing benchmark source`);
    }
    if (project.source && project.evidence !== 'implemented') throw new Error(`${project.id}: source requires implemented evidence`);
  }
  for (const skill of skills.values()) {
    requireRefs(Object.keys(skill.roles), roles, skill.id);
    requireRefs(skill.projects, projects, skill.id, (p) => !skill.public || p.public);
    skill.evidenceUrls.forEach(safeUrl);
    if (skill.public && skill.evidence === 'unverified') throw new Error(`${skill.id}: unverified public skill`);
    if (skill.evidence === 'implemented' && !skill.projects.some((id) => projects.get(id).evidence === 'implemented')) {
      throw new Error(`${skill.id}: implemented skill needs project evidence`);
    }
    if (['implemented', 'professional'].includes(skill.evidence) && !skill.lastVerified) {
      throw new Error(`${skill.id}: missing evidence review date`);
    }
    if (skill.evidence === 'professional' && !skill.evidenceUrls.length) {
      throw new Error(`${skill.id}: professional skill needs external evidence`);
    }
  }
  return data;
}

export function loadContent() {
  const files = readdirSync(repoFile('content/roles')).filter((name) => name.endsWith('.json'));
  if (files.length !== roleOrder.length || roleOrder.some((id) => !files.includes(`${id}.json`))) {
    throw new Error('Role filenames must match the eight supported routes.');
  }
  const roles = roleOrder.map((id) => {
    const role = read(`content/roles/${id}.json`);
    if (role.id !== id) throw new Error(`Role identity mismatch in ${id}.json`);
    return role;
  });
  return validateContent({
    profile: read('content/profile.json'),
    history: read('content/history.json'),
    resume: read('content/resume.json'),
    projects: read('content/projects.json'),
    skills: read('content/skills.json'),
    roles,
  });
}

export function publicContent({ profile, history, resume, roles, projects, skills }) {
  const chronology = (rows) => rows
    .filter((row) => row.public && row.verification !== 'unverified')
    .map(({ id, organization, dates, qualification, title, highlights, verification }) => ({
      id, organization, dates, qualification, verification,
      ...(verification === 'verified' ? { title, highlights } : {}),
    }));
  const verified = (rows) => rows.filter((row) => row.public && row.verification === 'verified')
    .map(({ id, name, description, url }) => ({ id, name, description, url }));
  const publicHistory = {
    experience: chronology(history.experience),
    education: chronology(history.education),
    certifications: verified(history.certifications),
    achievements: verified(history.achievements),
  };
  return {
    profile,
    history: publicHistory,
    resume: {
      ...resume,
      credentialNames: Object.fromEntries(history.certifications
        .filter(({ id }) => resume.certifications.includes(id)).map(({ id, name }) => [id, name])),
    },
    roles: roles.map((role) => ({
      ...role,
      credentials: role.credentials.filter((id) => publicHistory.certifications.some((row) => row.id === id)),
      experience: role.experience.filter((id) => publicHistory.experience.some((row) => row.id === id)),
    })),
    projects: projects.filter((row) => row.public),
    skills: skills.filter((row) => row.public),
  };
}
