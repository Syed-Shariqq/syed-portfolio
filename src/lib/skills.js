import { canonicalizeTech } from './tech.js';

const EXTRA_ALIASES = {
  postgresql: ['postgres'],
  'stripe api': ['stripe'],
};

function matchesStackItem(skillName, stackItem) {
  const canonicalSkill = canonicalizeTech(skillName).toLowerCase();
  const canonicalStack = canonicalizeTech(stackItem).toLowerCase();

  if (canonicalSkill === canonicalStack) {
    return true;
  }

  const extras = EXTRA_ALIASES[canonicalSkill];
  if (!extras) {
    return false;
  }

  const stackLower = stackItem.toLowerCase();
  return extras.some((alias) => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(stackLower);
  });
}

export function buildSkillsIndex(skillsGroups, buildsList) {
  const skillToProjects = {};
  const projectToSkills = {};

  for (const build of buildsList) {
    projectToSkills[build.slug] = [];
  }

  for (const items of Object.values(skillsGroups)) {
    for (const skill of items) {
      const matchedSlugs = buildsList
        .filter((build) => build.stack.some((item) => matchesStackItem(skill, item)))
        .map((build) => build.slug);

      skillToProjects[skill] = matchedSlugs;

      for (const slug of matchedSlugs) {
        projectToSkills[slug].push(skill);
      }
    }
  }

  return { skillToProjects, projectToSkills };
}
