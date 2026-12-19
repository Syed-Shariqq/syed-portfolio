import { useEffect, useRef } from 'react';

const TICKS = [
  { key: 'surface', short: 'S', pct: 0 },
  { key: 'proof', short: '01', pct: 33.333 },
  { key: 'system', short: '02', pct: 66.666 },
  { key: 'core', short: 'C', pct: 100 },
];

const LAYER_LABELS = {
  surface: 'SURFACE',
  proof: 'PROOF',
  system: 'SYSTEM',
  core: 'CORE',
};

export default function DepthGauge({ currentLayer = 'surface' }) {
  const markerRef = useRef(null);
  const mobileBarRef = useRef(null);
  const pctRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const percent = Math.round(progress * 100);

      if (markerRef.current) {
        markerRef.current.style.top = `${progress * 100}%`;
      }
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${percent}%`;
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div aria-hidden="true" data-layer={currentLayer} className="pointer-events-none">
      {/* Mobile top progress bar */}
      <div
        className="fixed inset-x-0 z-50 h-[3px] bg-line/40 md:hidden"
        style={{ top: 'env(safe-area-inset-top)' }}
      >
        <div
          ref={mobileBarRef}
          className="h-full w-full origin-left bg-fg"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Desktop vertical depth gauge */}
      <div className="fixed top-1/2 right-5 z-40 hidden h-[40vh] -translate-y-1/2 flex-col items-end justify-between text-fg transition-colors duration-300 ease-[var(--ease-strata)] md:flex lg:right-7">
        <div className="relative h-full w-10">
          <div className="absolute top-0 right-1 bottom-0 w-px bg-line" />

          {TICKS.map((tick) => {
            const active = tick.key === currentLayer;
            return (
              <div
                key={tick.key}
                className="absolute right-0 flex -translate-y-1/2 items-center gap-1.5"
                style={{ top: `${tick.pct}%` }}
              >
                <span
                  className={`font-mono text-[10px] tracking-[0.12em] uppercase transition-colors duration-200 ease-[var(--ease-strata)] ${
                    active ? 'font-semibold text-fg' : 'text-muted'
                  }`}
                >
                  {tick.short}
                </span>
                <span
                  className={`block h-px transition-all duration-200 ease-[var(--ease-strata)] ${
                    active ? 'w-2.5 bg-fg' : 'w-1.5 bg-line'
                  }`}
                />
              </div>
            );
          })}

          <span
            ref={markerRef}
            className="absolute right-[-2px] block h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-layer bg-fg"
            style={{ top: '0%' }}
          />
        </div>

        <div className="mt-4 flex flex-col items-end gap-0.5 text-right font-mono text-[10px] leading-tight tracking-[0.12em] uppercase">
          <span className="text-fg">{LAYER_LABELS[currentLayer] ?? 'SURFACE'}</span>
          <span ref={pctRef} className="text-muted tabular-nums">
            0%
          </span>
        </div>
      </div>
    </div>
  );
}
