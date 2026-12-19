import { modes, writeups } from '../data/portfolio.js';

const WRITEUP_PRIORITY_SLUG = {
  engineer: 'admin-updates-silently-failed', // RLS
  intern: 'crash-before-variable-existed', // TDZ
};

const SECTION_INTROS = {
  writeups: {
    neutral: 'Real bugs from real projects, and what each one taught me.',
    intern: 'Bugs I hit while learning to ship, and what each one taught me.',
    engineer: 'Bugs that taught me how the system actually works.',
  },
};

function resolveMode(mode) {
  if (mode === 'intern' || mode === 'engineer') {
    return modes[mode];
  }
  return modes.neutral;
}

/**
 * Returns the hero subline for the active audience mode.
 * Examples:
 * - getHeroSubline(null) === modes.neutral.subline
 * - getHeroSubline('intern') === modes.intern.subline
 * - getHeroSubline('engineer') === modes.engineer.subline
 */
export function getHeroSubline(mode) {
  return resolveMode(mode).subline;
}

/**
 * Returns the primary CTA label for the active audience mode.
 * Examples:
 * - getCtaLabel(null) === 'See the work'
 * - getCtaLabel('intern') === "See what I've shipped"
 * - getCtaLabel('engineer') === 'See the system view'
 */
export function getCtaLabel(mode) {
  return resolveMode(mode).ctaLabel;
}

/**
 * Returns the four hero stats for the active audience mode.
 * Examples:
 * - getStats(null).map((s) => s.id) === ['live-products', 'leetcode', 'bundle-cut', 'rls-tables']
 * - getStats('intern').map((s) => s.id) === ['leetcode', 'live-products', 'coding-since', 'hackathon-won']
 * - getStats('engineer').map((s) => s.id) === ['edge-functions', 'rls-tables', 'bundle-cut', 'scraper-threads']
 */
export function getStats(mode) {
  return resolveMode(mode).stats;
}

/**
 * Returns the default project view ('product' | 'system') for the active mode.
 * Examples:
 * - getDefaultView(null) === 'product'
 * - getDefaultView('intern') === 'product'
 * - getDefaultView('engineer') === 'system'
 */
export function getDefaultView(mode) {
  return resolveMode(mode).projectDefaultView;
}

export function hasPublishedWriteups(minCount = 2) {
  return writeups.filter((item) => item.body !== null).length >= minCount;
}

/**
 * Returns write-up slugs ordered for the active mode, keeping remaining order stable.
 * - engineer: RLS write-up first
 * - intern: TDZ write-up first
 * - neutral/null: default data order
 */
export function getWriteupOrder(mode) {
  const allSlugs = writeups.map((item) => item.slug);
  const firstSlug = WRITEUP_PRIORITY_SLUG[mode];
  if (!firstSlug || !allSlugs.includes(firstSlug)) {
    return allSlugs;
  }
  return [firstSlug, ...allSlugs.filter((slug) => slug !== firstSlug)];
}

const MORE_WORK_ORDER = {
  engineer: [
    'resqnet',
    'shift-planner',
    'assignment-reminder',
    'personal-productivity-backend',
    'eduaura',
    'horizon-university',
  ],
  intern: [
    'resqnet',
    'horizon-university',
    'eduaura',
    'shift-planner',
    'assignment-reminder',
    'personal-productivity-backend',
  ],
};

/**
 * Returns the 6 More Work slugs ordered for the active mode.
 * Neutral/null uses the engineer order.
 */
export function getMoreWorkOrder(mode) {
  if (mode === 'intern') {
    return MORE_WORK_ORDER.intern;
  }
  return MORE_WORK_ORDER.engineer;
}

/**
 * Returns a mode-aware intro line for the requested section.
 */
export function getSectionIntro(mode, section) {
  const intros = SECTION_INTROS[section];
  if (!intros) return '';
  if (mode === 'intern' || mode === 'engineer') {
    return intros[mode];
  }
  return intros.neutral;
}
