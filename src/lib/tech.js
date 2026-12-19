const EXACT_ALIASES = {
  tailwind: 'Tailwind CSS',
};

/**
 * Normalizes a stack/skill label for reliable cross-project matching.
 * Examples:
 * - "React 19" -> "React"
 * - "Spring Boot 4" -> "Spring Boot"
 * - "Tailwind CSS 4" -> "Tailwind CSS"
 * - "Tailwind" -> "Tailwind CSS"
 * - "Express 5" -> "Express"
 * - "Spring Security (HTTP Basic)" -> "Spring Security"
 */
export function canonicalizeTech(raw) {
  if (typeof raw !== 'string') return '';
  let name = raw.trim();
  // Remove trailing parenthetical qualifiers like "(HTTP Basic)"
  name = name.replace(/\s*\([^)]*\)\s*$/, '').trim();
  // Remove trailing numeric version tokens like "19", "4", "3", "17"
  name = name.replace(/\s+\d+(?:\.\d+)*$/, '').trim();
  const alias = EXACT_ALIASES[name.toLowerCase()];
  return alias ?? name;
}
