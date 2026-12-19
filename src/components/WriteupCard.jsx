import { useId, useState } from 'react';

export default function WriteupCard({ writeup }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const hasBody = Boolean(
    writeup.body && writeup.body.broke && writeup.body.found && writeup.body.fix
  );

  if (!hasBody) {
    return (
      <article className="flex h-full flex-col gap-3 rounded-card border border-line bg-layer p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-pill border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            {writeup.project}
          </span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-fg">
          {writeup.title}
        </h3>
        <p className="text-[0.9375rem] leading-relaxed text-muted">{writeup.teaser}</p>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-layer">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer flex-col gap-3 rounded-card p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:p-6"
      >
        <div className="flex w-full items-center justify-between gap-3">
          <span className="rounded-pill border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            {writeup.project}
          </span>
          <span
            aria-hidden="true"
            className={`font-mono text-sm text-muted transition-transform duration-200 ease-[var(--ease-strata)] ${
              expanded ? 'rotate-45' : ''
            }`}
          >
            +
          </span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-fg">
          {writeup.title}
        </h3>
        <p className="text-[0.9375rem] leading-relaxed text-muted">{writeup.teaser}</p>
      </button>

      <div
        id={panelId}
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows] duration-[400ms] ease-[var(--ease-strata)] motion-reduce:transition-none ${
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <dl className="flex flex-col gap-4 border-t border-line px-5 py-5 text-[0.9375rem] leading-relaxed md:px-6">
            <div className="flex flex-col gap-1">
              <dt className="type-mono text-[10px] text-muted">What broke</dt>
              <dd className="text-fg">{writeup.body.broke}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-mono text-[10px] text-muted">How I found it</dt>
              <dd className="text-fg">{writeup.body.found}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-mono text-[10px] text-muted">The fix</dt>
              <dd className="text-fg">{writeup.body.fix}</dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
