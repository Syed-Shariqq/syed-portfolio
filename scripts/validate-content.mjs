import process from 'node:process';
import portfolio from '../src/data/portfolio.js';

const BANNED_PHRASES = [
  'thousands',
  'trusted by',
  'customers',
  'clients',
  'years of experience',
  'senior',
  'anchor',
  'internship at',
  '10x',
  'revolutionary',
  'world-class',
  'million',
];

const PHONE_PATTERN =
  /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{4}\b|\b\d{10,12}\b/;

const HACKATHON_WIN_PATTERN = /\b(winner|won|first place|award)\b/i;

const RESQNET_FORBIDDEN_TERMS = ['gemini', 'llm', 'postgres', 'ai triage'];

const HTTP_URL_PATTERN = /\bhttp:\/\/[^\s"'`]+/i;

const errors = [];
const warnings = [];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function requireString(obj, key, path) {
  if (!obj || !isNonEmptyString(obj[key])) {
    errors.push(`Missing or empty required string: ${path}.${key}`);
  }
}

function requireStringArray(arr, path, { allowEmpty = false } = {}) {
  if (!Array.isArray(arr)) {
    errors.push(`Expected array: ${path}`);
    return;
  }
  if (!allowEmpty && arr.length === 0) {
    errors.push(`Expected non-empty array: ${path}`);
  }
  arr.forEach((item, index) => {
    if (!isNonEmptyString(item)) {
      errors.push(`Expected non-empty string at ${path}[${index}]`);
    }
  });
}

function checkUrl(value, path, { allowNull = false, allowRelative = false } = {}) {
  if (value === null) {
    if (allowNull) {
      warnings.push(`Null link (will be required in Phase 9): ${path}`);
    } else {
      errors.push(`Required URL is null: ${path}`);
    }
    return;
  }
  if (!isNonEmptyString(value)) {
    errors.push(`Invalid URL (must be non-empty string): ${path}`);
    return;
  }
  if (allowRelative && value.startsWith('/')) {
    return;
  }
  if (!value.startsWith('https://')) {
    errors.push(`Non-HTTPS URL at ${path}: "${value}"`);
  }
}

function walkStrings(node, path, callback) {
  if (typeof node === 'string') {
    callback(node, path);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, index) => walkStrings(item, `${path}[${index}]`, callback));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      walkStrings(value, path ? `${path}.${key}` : key, callback);
    }
  }
}

// 1. Profile
if (!portfolio.profile || typeof portfolio.profile !== 'object') {
  errors.push('Missing required object: profile');
} else {
  for (const key of ['name', 'location', 'education', 'codingSince', 'leetcode']) {
    requireString(portfolio.profile, key, 'profile');
  }
}

// 2. Links
if (!portfolio.links || typeof portfolio.links !== 'object') {
  errors.push('Missing required object: links');
} else {
  requireString(portfolio.links, 'email', 'links');
  if (
    isNonEmptyString(portfolio.links.email) &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(portfolio.links.email)
  ) {
    errors.push(`Invalid email address at links.email: "${portfolio.links.email}"`);
  }
  checkUrl(portfolio.links.linkedin, 'links.linkedin');
  checkUrl(portfolio.links.github, 'links.github');
  checkUrl(portfolio.links.leetcode, 'links.leetcode');
  checkUrl(portfolio.links.resume, 'links.resume', { allowRelative: true });
}

// 3. Modes & stats
if (!portfolio.modes || typeof portfolio.modes !== 'object') {
  errors.push('Missing required object: modes');
} else {
  for (const modeName of ['neutral', 'intern', 'engineer']) {
    const mode = portfolio.modes[modeName];
    const base = `modes.${modeName}`;
    if (!mode || typeof mode !== 'object') {
      errors.push(`Missing required mode: ${base}`);
      continue;
    }
    requireString(mode, 'subline', base);
    if (isNonEmptyString(mode.subline) && mode.subline.length > 140) {
      errors.push(`Subline too long (${mode.subline.length} > 140 chars) at ${base}.subline`);
    }
    requireString(mode, 'ctaLabel', base);
    requireString(mode, 'projectDefaultView', base);

    if (!Array.isArray(mode.stats) || mode.stats.length !== 4) {
      errors.push(`Expected exactly 4 stats at ${base}.stats`);
    } else {
      mode.stats.forEach((stat, index) => {
        const sp = `${base}.stats[${index}]`;
        if (!stat || typeof stat !== 'object') {
          errors.push(`Invalid stat object at ${sp}`);
          return;
        }
        requireString(stat, 'id', sp);
        requireString(stat, 'value', sp);
        requireString(stat, 'label', sp);
        if (!isNonEmptyString(stat.source)) {
          errors.push(`Stat missing source at ${sp}`);
        }
        if (stat.verified !== true) {
          errors.push(`Stat missing verified: true at ${sp}`);
        }
      });
    }
  }
}

// 4. Projects
if (!Array.isArray(portfolio.projects) || portfolio.projects.length === 0) {
  errors.push('Expected non-empty array: projects');
} else {
  portfolio.projects.forEach((project, index) => {
    const pp = `projects[${index}]`;
    requireString(project, 'slug', pp);
    requireString(project, 'name', pp);
    requireString(project, 'tagline', pp);
    requireString(project, 'status', pp);
    requireStringArray(project.stack, `${pp}.stack`);
    requireStringArray(project.facts, `${pp}.facts`);
    requireStringArray(project.knownLimits, `${pp}.knownLimits`, { allowEmpty: true });
    requireStringArray(project.screenshots, `${pp}.screenshots`, { allowEmpty: true });

    if (!Object.hasOwn(project, 'systemView')) {
      errors.push(`Missing key systemView at ${pp}`);
    } else if (project.systemView !== null && !isNonEmptyString(project.systemView)) {
      errors.push(`Invalid systemView at ${pp}`);
    }

    if (!project.links || typeof project.links !== 'object') {
      errors.push(`Missing links object at ${pp}.links`);
    } else {
      if (project.status === 'code only' && project.links.live !== null) {
        if (!isNonEmptyString(project.links.live) || !project.links.live.startsWith('https://')) {
          errors.push(
            `Code-only project has non-null live link without HTTPS URL at ${pp}.links.live: "${project.links.live}"`
          );
        }
      }
      checkUrl(project.links.live, `${pp}.links.live`, { allowNull: true });
      checkUrl(project.links.repo, `${pp}.links.repo`, { allowNull: true });
    }
  });
}

// 5. Writeups
if (!Array.isArray(portfolio.writeups) || portfolio.writeups.length === 0) {
  errors.push('Expected non-empty array: writeups');
} else {
  portfolio.writeups.forEach((writeup, index) => {
    const wp = `writeups[${index}]`;
    requireString(writeup, 'slug', wp);
    requireString(writeup, 'project', wp);
    requireString(writeup, 'title', wp);
    requireString(writeup, 'teaser', wp);
    if (!Object.hasOwn(writeup, 'body')) {
      errors.push(`Missing key body at ${wp}`);
    } else if (writeup.body !== null) {
      if (typeof writeup.body !== 'object' || Array.isArray(writeup.body)) {
        errors.push(`Expected object or null for ${wp}.body`);
      } else {
        for (const field of ['broke', 'found', 'fix']) {
          if (!isNonEmptyString(writeup.body[field])) {
            errors.push(`Writeup body missing non-empty "${field}" at ${wp}.body.${field}`);
          }
        }
      }
    }
  });
}

// 5b. Hackathons
if (!Array.isArray(portfolio.hackathons) || portfolio.hackathons.length === 0) {
  errors.push('Expected non-empty array: hackathons');
} else {
  portfolio.hackathons.forEach((hackathon, index) => {
    const hp = `hackathons[${index}]`;
    requireString(hackathon, 'slug', hp);
    requireString(hackathon, 'name', hp);
    requireString(hackathon, 'summary', hp);
    requireStringArray(hackathon.stack, `${hp}.stack`);
    if (hackathon.facts !== undefined) {
      requireStringArray(hackathon.facts, `${hp}.facts`, { allowEmpty: true });
    }
    requireStringArray(hackathon.knownLimits, `${hp}.knownLimits`, { allowEmpty: true });

    if (hackathon.slug === 'resqnet') {
      walkStrings(hackathon, hp, (text, path) => {
        const lower = text.toLowerCase();
        for (const term of RESQNET_FORBIDDEN_TERMS) {
          if (lower.includes(term)) {
            errors.push(`Forbidden term "${term}" found in resqnet at ${path}: "${text}"`);
          }
        }
      });
    }

    if (!hackathon.links || typeof hackathon.links !== 'object') {
      errors.push(`Missing links object at ${hp}.links`);
    } else {
      checkUrl(hackathon.links.live, `${hp}.links.live`, { allowNull: true });
      checkUrl(hackathon.links.repo, `${hp}.links.repo`, { allowNull: true });
    }

    if (hackathon.won !== true && hackathon.won !== false && hackathon.won !== null) {
      errors.push(`Invalid hackathon.won value at ${hp}.won (must be true, false, or null)`);
    } else if (hackathon.won !== true) {
      walkStrings(hackathon, hp, (text, path) => {
        if (HACKATHON_WIN_PATTERN.test(text)) {
          errors.push(`Hackathon win claim found while won !== true at ${path}: "${text}"`);
        }
      });
    }
  });
}

// 6. Skills
if (!portfolio.skills || typeof portfolio.skills !== 'object') {
  errors.push('Missing required object: skills');
} else {
  const entries = Object.entries(portfolio.skills);
  if (entries.length === 0) {
    errors.push('Expected non-empty object: skills');
  }
  for (const [group, items] of entries) {
    requireStringArray(items, `skills.${group}`);
  }
}

// 7. Global text scans: banned phrases, http:// URLs, phone numbers
walkStrings(portfolio, '', (text, path) => {
  const lower = text.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      errors.push(`Banned phrase "${phrase}" found at ${path}: "${text}"`);
    }
  }
  if (HTTP_URL_PATTERN.test(text)) {
    errors.push(`Non-HTTPS http:// URL found at ${path}: "${text}"`);
  }
  if (PHONE_PATTERN.test(text)) {
    errors.push(`Possible phone number pattern found at ${path}: "${text}"`);
  }
});

for (const warning of warnings) {
  console.warn(`WARN: ${warning}`);
}

if (errors.length > 0) {
  console.error(`\nContent validation FAILED with ${errors.length} error(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Content validation PASSED (${warnings.length} warning${warnings.length === 1 ? '' : 's'}).`
);
