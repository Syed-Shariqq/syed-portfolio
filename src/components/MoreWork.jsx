import { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import TiltCard from './TiltCard';
import Button from './Button';
import ScrambleLabel from './ScrambleLabel';
import { hackathons, projects } from '../data/portfolio';
import { useMode } from '../context/ModeContext';
import { getMoreWorkOrder } from '../lib/content';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_SLUGS = new Set(['skillgate', 'costtrack']);

function buildItemMap() {
  const map = new Map();
  for (const project of projects) {
    if (FEATURED_SLUGS.has(project.slug)) continue;
    map.set(project.slug, {
      slug: project.slug,
      kind: 'project',
      name: project.name,
      description: project.tagline,
      status: project.status === 'live' ? 'Live' : 'Code only',
      won: null,
      stack: project.stack,
      facts: project.facts ?? [],
      knownLimits: project.knownLimits ?? [],
      links: project.links ?? { live: null, repo: null },
    });
  }
  for (const hackathon of hackathons) {
    map.set(hackathon.slug, {
      slug: hackathon.slug,
      kind: 'hackathon',
      name: hackathon.name,
      description: hackathon.summary,
      status: 'Built at a hackathon',
      won: hackathon.won,
      stack: hackathon.stack,
      facts: hackathon.facts ?? [],
      knownLimits: hackathon.knownLimits ?? [],
      links: hackathon.links ?? { live: null, repo: null },
    });
  }
  return map;
}

const ITEM_MAP = buildItemMap();

export default function MoreWork() {
  const { mode } = useMode();
  const sectionRef = useRef(null);
  const gridId = useId();
  const [showAllMobile, setShowAllMobile] = useState(false);

  const [displayedMode, setDisplayedMode] = useState(mode);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || displayedMode === mode) return undefined;

    const fadeOutTimer = window.setTimeout(() => {
      setVisible(false);
    }, 0);

    const swapTimer = window.setTimeout(() => {
      setDisplayedMode(mode);
      setVisible(true);
    }, 100);

    return () => {
      window.clearTimeout(fadeOutTimer);
      window.clearTimeout(swapTimer);
    };
  }, [mode, displayedMode, reducedMotion]);

  const activeMode = reducedMotion ? mode : displayedMode;

  const orderedItems = useMemo(
    () =>
      getMoreWorkOrder(activeMode)
        .map((slug) => ITEM_MAP.get(slug))
        .filter(Boolean),
    [activeMode]
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('[data-reveal]', {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: easeStrata,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const extraCount = Math.max(0, orderedItems.length - 3);

  return (
    <section
      ref={sectionRef}
      id="more-work"
      className="flex flex-col gap-8 border-t border-line pt-16"
    >
      <div data-reveal="" className="flex flex-col gap-2">
        <p className="type-mono text-muted">
          <ScrambleLabel text="MORE WORK" />
        </p>
        <h2 className="type-h2 font-display font-semibold text-fg">
          Other builds &amp; hackathons
        </h2>
      </div>

      <div
        id={gridId}
        data-reveal=""
        className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 transition-opacity duration-100 ease-[var(--ease-strata)] ${
          reducedMotion || visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {orderedItems.map((item, index) => {
          const hideOnMobile = index >= 3 && !showAllMobile;
          const hasLinks = Boolean(item.links.live || item.links.repo);

          return (
            <div key={item.slug} className={hideOnMobile ? 'hidden md:flex' : 'flex'}>
              <TiltCard className="flex h-full w-full flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-pill border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {item.kind === 'project' && (
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.status === 'Live' ? 'bg-fg' : 'bg-muted'
                        }`}
                      />
                    )}
                    {item.status}
                  </span>
                  {item.kind === 'hackathon' && item.won === true && (
                    <span className="inline-flex items-center rounded-pill border border-fg px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-fg">
                      Won
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-fg">
                    {item.name}
                  </h3>
                  <p className="text-[0.9375rem] leading-relaxed text-muted">{item.description}</p>
                </div>

                <ul aria-label={`${item.name} stack`} className="flex flex-wrap gap-1.5">
                  {item.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-pill border border-line px-2.5 py-1 font-mono text-[10px] leading-snug text-muted"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                {item.facts.length > 0 && (
                  <ul className="flex flex-col gap-2 text-[0.875rem] leading-relaxed text-fg">
                    {item.facts.slice(0, 3).map((fact) => (
                      <li key={fact} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-[0.58em] h-1 w-1 shrink-0 rounded-full bg-muted"
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {item.knownLimits.length > 0 && (
                  <div className="flex flex-col gap-1 pt-1">
                    {item.knownLimits.map((limit) => (
                      <p key={limit} className="font-mono text-[11px] leading-relaxed text-muted">
                        Known limit: {limit}
                      </p>
                    ))}
                  </div>
                )}

                {hasLinks && (
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                    {item.links.live && (
                      <Button
                        variant="ghost"
                        href={item.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 text-xs"
                      >
                        Live site
                      </Button>
                    )}
                    {item.links.repo && (
                      <Button
                        variant="ghost"
                        href={item.links.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 text-xs"
                      >
                        Source on GitHub
                      </Button>
                    )}
                  </div>
                )}
              </TiltCard>
            </div>
          );
        })}
      </div>

      {extraCount > 0 && (
        <div className="flex justify-center md:hidden">
          <Button
            variant="ghost"
            aria-expanded={showAllMobile}
            aria-controls={gridId}
            onClick={() => setShowAllMobile((prev) => !prev)}
          >
            {showAllMobile ? 'Show fewer' : `Show ${extraCount} more`}
          </Button>
        </div>
      )}
    </section>
  );
}
