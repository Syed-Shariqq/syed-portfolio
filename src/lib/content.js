import { modes } from '../data/portfolio.js';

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
