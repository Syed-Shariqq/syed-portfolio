import { useState } from 'react';
import Layer from './Layer';
import Button from './Button';
import { CONTRAST_PAIRS, contrastRatio, readLayerTokens } from '../lib/contrast';

const LAYERS = [
  { name: 'surface', label: 'SURFACE · LIGHT', note: 'Primary paper band for the top layer.' },
  { name: 'proof', label: 'LAYER 01 · PROOF', note: 'Elevated dark charcoal band for evidence.' },
  { name: 'system', label: 'LAYER 02 · SYSTEM VIEW', note: 'Deep graphite band for architecture.' },
  { name: 'core', label: 'CORE · CONTACT', note: 'Deepest ink band closing the descent.' },
];

function computeContrastRows() {
  if (typeof document === 'undefined') return [];
  return LAYERS.map(({ name }) => {
    const tokens = readLayerTokens(name);
    const checks = CONTRAST_PAIRS.map((pair) => {
      const fg = tokens[pair.fgKey];
      const bg = tokens[pair.bgKey];
      const ratio = contrastRatio(fg, bg);
      return {
        ...pair,
        fg,
        bg,
        ratio,
        pass: ratio >= pair.threshold,
      };
    });
    return { name, tokens, checks };
  });
}

export default function StyleGuide() {
  const [rows] = useState(computeContrastRows);

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <header data-layer="surface" className="bg-layer text-fg border-b border-line py-8">
        <div className="mx-auto flex w-full max-w-container flex-wrap items-center justify-between gap-4 px-gutter md:px-gutter-lg">
          <div>
            <p className="type-mono text-muted">DEV TOOL · #STYLEGUIDE</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              Design tokens &amp; WCAG contrast audit
            </h1>
          </div>
          <Button variant="ghost" href="#top">
            Back to shell
          </Button>
        </div>
      </header>

      {LAYERS.map(({ name, label, note }) => (
        <Layer key={name} layer={name} id={`styleguide-${name}`}>
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-4 border-b border-line pb-8">
              <p className="type-mono text-muted">{label}</p>
              <p className="type-hero font-display font-semibold">
                Systems with <span className="font-serif font-normal italic">depth.</span>
              </p>
              <p className="type-body text-muted">{note}</p>
            </div>

            <div className="grid gap-10 md:grid-cols-2">
              <div className="flex flex-col gap-4">
                <p className="type-mono text-muted">HEADING 02 &amp; BODY</p>
                <h2 className="type-h2 font-display font-semibold leading-[1.05] tracking-[-0.03em]">
                  Layered tokens stay consistent.
                </h2>
                <p className="type-body text-fg">
                  Every component reads the same layer-scoped custom properties. Background,
                  foreground, muted text, hairline borders, and accent contrast shift automatically
                  with each band.
                </p>
                <p className="type-body text-muted">
                  Secondary copy uses the muted token while maintaining readable contrast against
                  the active layer surface.
                </p>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <p className="type-mono text-muted">ACTIONS &amp; LINK</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Button variant="primary">Primary action</Button>
                    <Button variant="ghost">Ghost action</Button>
                    <a
                      href={`#styleguide-${name}`}
                      className="inline-flex min-h-[44px] items-center text-sm font-medium text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Accent link
                    </a>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="type-mono text-muted">FOCUSED-STATE DEMO</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Button variant="primary" className="outline-2 outline-offset-2 outline-accent">
                      Focused primary
                    </Button>
                    <Button variant="ghost" className="outline-2 outline-offset-2 outline-accent">
                      Focused ghost
                    </Button>
                  </div>
                </div>

                <div className="rounded-card border border-line p-5">
                  <p className="type-mono text-muted mb-2">RADIUS &amp; HAIRLINE</p>
                  <p className="font-mono text-xs text-fg">
                    card: 14px · pill: 999px · border: 1px solid var(--layer-line)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Layer>
      ))}

      <Layer layer="surface" id="contrast-audit">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="type-mono text-muted">COMPUTED IN CODE · WCAG 2.1</p>
            <h2 className="type-h2 font-display font-semibold leading-[1.05] tracking-[-0.03em]">
              Contrast audit
            </h2>
            <p className="type-body text-muted">
              Ratios are computed directly from the resolved CSS custom properties for each{' '}
              <code className="font-mono text-sm text-fg">data-layer</code> band using the WCAG
              relative-luminance formula.
            </p>
          </div>

          <div className="overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="type-mono text-muted px-4 py-3 font-medium">Layer</th>
                  <th className="type-mono text-muted px-4 py-3 font-medium">Pair</th>
                  <th className="type-mono text-muted px-4 py-3 font-medium">Tokens</th>
                  <th className="type-mono text-muted px-4 py-3 font-medium">Ratio</th>
                  <th className="type-mono text-muted px-4 py-3 font-medium">Min</th>
                  <th className="type-mono text-muted px-4 py-3 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.flatMap(({ name, checks }) =>
                  checks.map((check, idx) => (
                    <tr
                      key={`${name}-${check.key}`}
                      className={
                        idx === checks.length - 1
                          ? 'border-b border-line last:border-b-0'
                          : 'border-b border-line/50'
                      }
                    >
                      <td className="px-4 py-3 font-mono text-xs uppercase tracking-wider text-fg">
                        {name}
                      </td>
                      <td className="px-4 py-3 text-fg">{check.label}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-line"
                            style={{ backgroundColor: check.fg }}
                            aria-hidden="true"
                          />
                          {check.fg}
                          <span aria-hidden="true">/</span>
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-line"
                            style={{ backgroundColor: check.bg }}
                            aria-hidden="true"
                          />
                          {check.bg}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-fg">
                        {check.ratio.toFixed(2)}:1
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted">
                        {check.threshold.toFixed(1)}:1
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-fg">
                        {check.pass ? 'PASS' : 'FAIL'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Layer>
    </main>
  );
}
