const SKILL_ALIASES = {
  react: ['react'],
  vite: ['vite'],
  'tailwind css': ['tailwind'],
  'tanstack query': ['tanstack query'],
  'spring boot': ['spring boot'],
  'spring security': ['spring security'],
  supabase: ['supabase'],
  postgresql: ['postgresql', 'postgres'],
  mysql: ['mysql'],
  redis: ['redis'],
  docker: ['docker'],
  'stripe api': ['stripe'],
};

function matchesStackItem(skillName, stackItem) {
  const key = skillName.toLowerCase();
  const stackLower = stackItem.toLowerCase();
  const needles = SKILL_ALIASES[key] ?? [key];
  return needles.some((needle) => {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(stackLower);
  });
}

export function buildSkillsIndex(skillsGroups, projectsList) {
  const skillToProjects = {};
  const projectToSkills = {};

  for (const project of projectsList) {
    projectToSkills[project.slug] = [];
  }

  for (const items of Object.values(skillsGroups)) {
    for (const skill of items) {
      const matchedSlugs = projectsList
        .filter((project) => project.stack.some((item) => matchesStackItem(skill, item)))
        .map((project) => project.slug);

      skillToProjects[skill] = matchedSlugs;

      for (const slug of matchedSlugs) {
        projectToSkills[slug].push(skill);
      }
    }
  }

  return { skillToProjects, projectToSkills };
}
