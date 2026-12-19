import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import WriteupCard from './WriteupCard';
import ScrambleLabel from './ScrambleLabel';
import { writeups } from '../data/portfolio';
import { useMode } from '../context/ModeContext';
import { getSectionIntro, getWriteupOrder } from '../lib/content';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

const WRITEUPS_BY_SLUG = Object.fromEntries(writeups.map((item) => [item.slug, item]));

export default function HowIThink() {
  const { mode } = useMode();
  const sectionRef = useRef(null);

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
  const intro = getSectionIntro(activeMode, 'writeups');

  const orderedWriteups = useMemo(
    () =>
      getWriteupOrder(activeMode)
        .map((slug) => WRITEUPS_BY_SLUG[slug])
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

  return (
    <section
      ref={sectionRef}
      id="how-i-think"
      className="flex flex-col gap-8 border-t border-line pt-16"
    >
      <div data-reveal="" className="flex flex-col gap-3">
        <p className="type-mono text-muted">
          <ScrambleLabel text="HOW I THINK" />
        </p>
        <h2 className="type-h2 font-display font-semibold text-fg">Debugging notes</h2>
        <p
          aria-live="polite"
          className={`type-body text-muted transition-opacity duration-100 ease-[var(--ease-strata)] ${
            reducedMotion || visible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {intro}
        </p>
      </div>

      <div
        data-reveal=""
        className={`grid grid-cols-1 gap-4 md:grid-cols-2 transition-opacity duration-100 ease-[var(--ease-strata)] ${
          reducedMotion || visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {orderedWriteups.map((item) => (
          <WriteupCard key={item.slug} writeup={item} />
        ))}
      </div>
    </section>
  );
}
