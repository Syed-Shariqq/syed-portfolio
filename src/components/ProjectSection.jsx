import { useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Layer from './Layer';
import Button from './Button';
import PeelToggle from './PeelToggle';
import PeelStage from './PeelStage';
import ScrambleLabel from './ScrambleLabel';
import { gallery } from '../data/assets';
import { useMode } from '../context/ModeContext';
import { getDefaultView } from '../lib/content';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_FACT_COUNT = 6;

export default function ProjectSection({
  project,
  layer = 'proof',
  id = 'proof',
  sectionLabel = 'LAYER 01 · PROOF',
  className = 'relative z-20 rounded-t-[28px]',
  onLightboxChange,
}) {
  const { mode } = useMode();
  const [userView, setUserView] = useState(null);
  const sectionRef = useRef(null);
  const idPrefix = useId();

  const hasSystemView = Boolean(project.systemView);
  const defaultView = hasSystemView ? getDefaultView(mode) : 'product';
  const activeView = hasSystemView ? (userView ?? defaultView) : 'product';

  const primaryFacts = project.facts.slice(0, INITIAL_FACT_COUNT);
  const extraFacts = project.facts.slice(INITIAL_FACT_COUNT);
  const slides = gallery[project.slug] ?? [];
  const statusLabel = project.status === 'live' ? 'Live' : 'Code only';
  const hasLinks = Boolean(project.links?.live || project.links?.repo);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Do NOT pass clearProps here, or `.js [data-reveal]` re-applies hidden styles.
        gsap.to('[data-reveal]', {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: easeStrata,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const handleSelectView = (nextView) => {
    setUserView(nextView);
  };

  return (
    <Layer ref={sectionRef} layer={layer} id={id} className={className}>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left column: 5 cols */}
        <div className="flex flex-col items-start gap-5 lg:col-span-5">
          <p data-reveal="" className="type-mono text-muted">
            <ScrambleLabel text={sectionLabel} />
          </p>

          <h2 data-reveal="" className="type-h2 font-display font-semibold text-fg">
            {project.name}
          </h2>

          <p data-reveal="" className="type-body text-muted">
            {project.tagline}
          </p>

          <div data-reveal="" className="flex items-center">
            <span className="inline-flex items-center gap-2 rounded-pill border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  project.status === 'live' ? 'bg-fg' : 'bg-muted'
                }`}
              />
              {statusLabel}
            </span>
          </div>

          {hasLinks && (
            <div data-reveal="" className="flex flex-wrap items-center gap-3 pt-1">
              {project.links.live && (
                <Button
                  variant="primary"
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open live product
                </Button>
              )}
              {project.links.repo && (
                <Button
                  variant="ghost"
                  href={project.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source on GitHub
                </Button>
              )}
            </div>
          )}

          <ul data-reveal="" aria-label="Technology stack" className="flex flex-wrap gap-2 pt-1">
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded-pill border border-line px-3 py-1 font-mono text-[11px] leading-snug text-muted"
              >
                {item}
              </li>
            ))}
          </ul>

          <div data-reveal="" className="flex w-full flex-col gap-4 border-t border-line pt-5">
            <ul className="flex flex-col gap-2.5 text-[0.9375rem] leading-relaxed text-fg">
              {primaryFacts.map((fact) => (
                <li key={fact} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] h-1 w-1 shrink-0 rounded-full bg-muted"
                  />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            {extraFacts.length > 0 && (
              <details className="group w-full rounded-card border border-line">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-fg transition-colors duration-200 ease-[var(--ease-strata)] hover:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                  <span>More engineering details ({extraFacts.length})</span>
                  <span
                    aria-hidden="true"
                    className="text-muted transition-transform duration-200 ease-[var(--ease-strata)] group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <ul className="flex flex-col gap-2.5 border-t border-line px-4 py-4 text-[0.9375rem] leading-relaxed text-muted">
                  {extraFacts.map((fact) => (
                    <li key={fact} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[0.58em] h-1 w-1 shrink-0 rounded-full bg-muted"
                      />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {project.knownLimits?.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {project.knownLimits.map((limit) => (
                  <p key={limit} className="font-mono text-xs leading-relaxed text-muted">
                    Known limit: {limit}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: 7 cols */}
        <div
          data-reveal=""
          className="flex w-full flex-col gap-4 lg:col-span-7 lg:sticky lg:top-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PeelToggle
              hasSystemView={hasSystemView}
              activeView={activeView}
              onSelect={handleSelectView}
              idPrefix={idPrefix}
            />
            <span className="type-mono text-muted">
              {activeView === 'system' ? 'Architecture view' : `${slides.length} screens`}
            </span>
          </div>

          <PeelStage
            activeView={activeView}
            slides={slides}
            projectName={project.name}
            systemViewId={project.systemView}
            idPrefix={idPrefix}
            onLightboxChange={onLightboxChange}
          />
        </div>
      </div>
    </Layer>
  );
}
