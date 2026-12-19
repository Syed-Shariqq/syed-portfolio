function normalizeHex(input) {
  const value = input.trim().toLowerCase();
  if (!value.startsWith('#')) {
    throw new Error(`Expected hex color, got "${input}"`);
  }
  const hex = value.slice(1);
  if (hex.length === 3) {
    return hex
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (hex.length === 6) {
    return hex;
  }
  throw new Error(`Unsupported hex length in "${input}"`);
}

function parseColor(input) {
  const value = input.trim();
  if (value.startsWith('#')) {
    const hex = normalizeHex(value);
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  const rgbMatch = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  }
  throw new Error(`Unsupported color format "${input}"`);
}

function linearizeChannel(channel) {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(color) {
  const [r, g, b] = parseColor(color);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

export function contrastRatio(foreground, background) {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function readLayerTokens(layerName) {
  const probe = document.createElement('div');
  probe.setAttribute('data-layer', layerName);
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  document.body.appendChild(probe);

  const styles = getComputedStyle(probe);
  const tokens = {
    bg: styles.getPropertyValue('--layer-bg').trim(),
    fg: styles.getPropertyValue('--layer-fg').trim(),
    muted: styles.getPropertyValue('--layer-muted').trim(),
    accent: styles.getPropertyValue('--layer-accent').trim(),
    onAccent: styles.getPropertyValue('--layer-on-accent').trim(),
    line: styles.getPropertyValue('--layer-line').trim(),
  };

  probe.remove();
  return tokens;
}

export const CONTRAST_PAIRS = [
  { key: 'fg-bg', label: 'fg on bg', fgKey: 'fg', bgKey: 'bg', threshold: 4.5 },
  { key: 'muted-bg', label: 'muted on bg', fgKey: 'muted', bgKey: 'bg', threshold: 4.5 },
  {
    key: 'accent-bg-text',
    label: 'accent on bg (text)',
    fgKey: 'accent',
    bgKey: 'bg',
    threshold: 4.5,
  },
  {
    key: 'accent-bg-ui',
    label: 'accent on bg (UI)',
    fgKey: 'accent',
    bgKey: 'bg',
    threshold: 3.0,
  },
  {
    key: 'on-accent-accent',
    label: 'on-accent on accent',
    fgKey: 'onAccent',
    bgKey: 'accent',
    threshold: 4.5,
  },
];
