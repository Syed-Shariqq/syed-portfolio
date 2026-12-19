import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Button from './Button';
import AudienceSelector from './AudienceSelector';
import HeroCard from './HeroCard';
import StatStrip from './StatStrip';
import { portrait, projectCards } from '../data/assets';
import { useMode } from '../context/ModeContext';
import { getCtaLabel, getHeroSubline, getStats } from '../lib/content';
import { scrollToTarget } from '../lib/scroll';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

const CARDS_BY_ID = Object.fromEntries(projectCards.map((card) => [card.id, card]));

// Explicit card placement configs: { id, x (left %), y (top %), depth, rotate (deg), size (width %) }
// Portrait & disc share center x = 67% on desktop (lg+). Max 4 desktop cards:
// - White CostTrack cards on the LEFT of the portrait
// - Dark SkillGate cards on the RIGHT of the portrait
const DESKTOP_CARD_CONFIG = [
  {
    id: 'costtrack-analytics',
    x: 41,
    y: 11,
    depth: 'back',
    rotate: -3,
    size: 19.5,
    floatDuration: 8.8,
    floatDelay: 1.1,
    scrollEnd: { y: 92, scale: 0.95 },
  },
  {
    id: 'skillgate-dashboard',
    x: 74,
    y: 13,
    depth: 'back',
    rotate: 2.5,
    size: 21.5,
    floatDuration: 7.6,
    floatDelay: 0.2,
    scrollEnd: { y: 78, scale: 0.96 },
  },
  {
    id: 'costtrack-landing',
    x: 37,
    y: 62,
    depth: 'front',
    rotate: -2,
    size: 14.8,
    floatDuration: 7.1,
    floatDelay: 1.7,
    scrollEnd: { x: -56, y: -44, scale: 1.12, opacity: 0 },
  },
  {
    id: 'skillgate-result',
    x: 82.2,
    y: 48,
    depth: 'front',
    rotate: 2,
    size: 14.8,
    floatDuration: 6.4,
    floatDelay: 0.3,
    scrollEnd: { x: 96, y: -48, scale: 1.14, opacity: 0 },
  },
];

const TABLET_CARD_CONFIG = [
  {
    id: 'costtrack-landing',
    x: 2,
    y: 17,
    depth: 'front',
    rotate: -3.5,
    size: 26,
    floatDuration: 7.1,
    floatDelay: 1.7,
    scrollEnd: { x: -90, y: -36, scale: 1.12, opacity: 0 },
  },
  {
    id: 'skillgate-result',
    x: 74,
    y: 16,
    depth: 'front',
    rotate: 3.5,
    size: 22,
    floatDuration: 6.4,
    floatDelay: 0.3,
    scrollEnd: { x: 90, y: -36, scale: 1.12, opacity: 0 },
  },
];

const MOBILE_CARD_CONFIG = [
  {
    id: 'costtrack-landing',
    x: 1,
    y: 16,
    depth: 'front',
    rotate: -4,
    size: 25,
    floatDuration: 7.1,
    floatDelay: 1.7,
    scrollEnd: { x: -90, y: -36, scale: 1.12, opacity: 0 },
  },
  {
    id: 'skillgate-result',
    x: 74,
    y: 15,
    depth: 'front',
    rotate: 4,
    size: 23,
    floatDuration: 6.4,
    floatDelay: 0.3,
    scrollEnd: { x: 90, y: -36, scale: 1.12, opacity: 0 },
  },
];

function useHeroBreakpoint() {
  const getBp = () => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop';
    if (window.matchMedia('(min-width: 768px)').matches) return 'tablet';
    return 'mobile';
  };
  const [bp, setBp] = useState(getBp);

  useEffect(() => {
    const mqLg = window.matchMedia('(min-width: 1024px)');
    const mqMd = window.matchMedia('(min-width: 768px)');
    const sync = () => setBp(getBp());
    mqLg.addEventListener('change', sync);
    mqMd.addEventListener('change', sync);
    return () => {
      mqLg.removeEventListener('change', sync);
      mqMd.removeEventListener('change', sync);
    };
  }, []);

  return bp;
}

export default function Hero() {
  const { mode } = useMode();
  const breakpoint = useHeroBreakpoint();
  const isDesktopLayout = breakpoint === 'desktop';
  const activeCards =
    breakpoint === 'desktop'
      ? DESKTOP_CARD_CONFIG
      : breakpoint === 'tablet'
        ? TABLET_CARD_CONFIG
        : MOBILE_CARD_CONFIG;
  const targetSubline = getHeroSubline(mode);
  const ctaLabel = getCtaLabel(mode);
  const stats = getStats(mode);

  const [displayedSubline, setDisplayedSubline] = useState(targetSubline);
  const [sublineVisible, setSublineVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const heroRef = useRef(null);
  const discParallaxRef = useRef(null);
  const portraitScrollRef = useRef(null);
  const portraitParallaxRef = useRef(null);
  const textScrollRef = useRef(null);
  const overlayRef = useRef(null);

  const cardScrollRefs = useRef([]);
  const cardParallaxRefs = useRef([]);
  const cardFloatRefs = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || displayedSubline === targetSubline) return undefined;

    const fadeOutTimer = window.setTimeout(() => {
      setSublineVisible(false);
    }, 0);

    const swapTimer = window.setTimeout(() => {
      setDisplayedSubline(targetSubline);
      setSublineVisible(true);
    }, 100);

    return () => {
      window.clearTimeout(fadeOutTimer);
      window.clearTimeout(swapTimer);
    };
  }, [targetSubline, displayedSubline, reducedMotion]);

  const activeSubline = reducedMotion ? targetSubline : displayedSubline;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cleanups = [];

        // Load sequence (all <= 0.9s with cubic-bezier(0.22, 1, 0.36, 1)).
        // Do NOT use clearProps: 'transform' here, or the `.js [data-hero-line]`
        // stylesheet rule immediately re-applies translateY(108%) and hides the h1.
        gsap.to('[data-hero-line]', {
          y: 0,
          duration: 0.8,
          stagger: 0.06,
          ease: easeStrata,
        });

        gsap.to('[data-hero-portrait]', {
          opacity: 1,
          scale: 1,
          duration: 0.9,
          ease: easeStrata,
        });

        // Idle float per card (±6px, 6–9s, distinct phases) started after load completes
        const floatTweens = [];
        let heroInView = true;

        const pauseFloats = () => {
          for (const tween of floatTweens) tween.pause();
        };
        const resumeFloats = () => {
          if (!heroInView || document.hidden) return;
          for (const tween of floatTweens) tween.resume();
        };

        const startFloats = () => {
          activeCards.forEach((layout, index) => {
            const el = cardFloatRefs.current[index];
            if (!el) return;
            const tween = gsap.to(el, {
              y: index % 2 === 0 ? -6 : 6,
              duration: layout.floatDuration,
              delay: layout.floatDelay,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              paused: !heroInView || document.hidden,
            });
            floatTweens.push(tween);
          });
        };

        gsap.to('[data-hero-card]', {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: easeStrata,
          onComplete: startFloats,
        });

        // Scroll descent scrub anchored to #proof sliding over the sticky hero
        const proofEl = document.getElementById('proof');
        if (proofEl) {
          const descentTl = gsap.timeline({
            scrollTrigger: {
              trigger: proofEl,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.6,
              onLeave: () => {
                heroInView = false;
                pauseFloats();
              },
              onEnterBack: () => {
                heroInView = true;
                resumeFloats();
              },
            },
          });

          activeCards.forEach((layout, index) => {
            const scrollEl = cardScrollRefs.current[index];
            if (!scrollEl) return;
            descentTl.to(
              scrollEl,
              {
                ...layout.scrollEnd,
                ease: 'none',
              },
              0
            );
          });

          if (portraitScrollRef.current) {
            descentTl.to(
              portraitScrollRef.current,
              {
                yPercent: -6,
                scale: 1.04,
                ease: 'none',
              },
              0
            );
          }

          if (textScrollRef.current) {
            descentTl.to(
              textScrollRef.current,
              {
                yPercent: -8,
                ease: 'none',
              },
              0
            );
          }

          if (overlayRef.current) {
            descentTl.to(
              overlayRef.current,
              {
                opacity: 0.6,
                ease: 'none',
              },
              0
            );
          }
        }

        const onVisibilityChange = () => {
          if (document.hidden) {
            pauseFloats();
          } else {
            resumeFloats();
          }
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        cleanups.push(() => {
          document.removeEventListener('visibilitychange', onVisibilityChange);
        });

        // Pointer parallax only on desktop fine pointers
        const finePointerQuery = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
        if (finePointerQuery.matches && heroRef.current) {
          const heroEl = heroRef.current;
          const setters = [];

          const addXY = (el, maxOffset) => {
            if (!el) return null;
            const entry = {
              maxOffset,
              xTo: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }),
              yTo: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }),
            };
            setters.push(entry);
            return entry;
          };

          addXY(discParallaxRef.current, 8);
          addXY(portraitParallaxRef.current, 10);

          const cardSetters = activeCards.map((layout, index) => {
            const el = cardParallaxRefs.current[index];
            if (!el) return null;
            gsap.set(el, { rotation: layout.rotate });
            const maxOffset = layout.depth === 'front' ? 32 : 18;
            return {
              maxOffset,
              xTo: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' }),
              yTo: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }),
              rotYTo: gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' }),
              rotXTo: gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' }),
            };
          });

          const onPointerMove = (event) => {
            if (document.hidden) return;
            const rect = heroEl.getBoundingClientRect();
            const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

            for (const setter of setters) {
              setter.xTo(-nx * setter.maxOffset);
              setter.yTo(-ny * setter.maxOffset);
            }

            for (const setter of cardSetters) {
              if (!setter) continue;
              setter.xTo(-nx * setter.maxOffset);
              setter.yTo(-ny * setter.maxOffset);
              setter.rotYTo(-nx * 6);
              setter.rotXTo(ny * 6);
            }
          };

          const resetParallax = () => {
            for (const setter of setters) {
              setter.xTo(0);
              setter.yTo(0);
            }
            for (const setter of cardSetters) {
              if (!setter) continue;
              setter.xTo(0);
              setter.yTo(0);
              setter.rotYTo(0);
              setter.rotXTo(0);
            }
          };

          heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
          heroEl.addEventListener('pointerleave', resetParallax, { passive: true });

          cleanups.push(() => {
            heroEl.removeEventListener('pointermove', onPointerMove);
            heroEl.removeEventListener('pointerleave', resetParallax);
          });
        }

        return () => {
          for (const cleanup of cleanups) cleanup();
          for (const tween of floatTweens) tween.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [breakpoint] }
  );

  const handleSeeWork = (event) => {
    event.preventDefault();
    scrollToTarget('#proof');
  };

  return (
    <section
      ref={heroRef}
      id="top"
      data-layer="surface"
      className="relative z-10 min-h-[100svh] overflow-clip bg-layer text-fg lg:sticky lg:top-0"
    >
      <div
        className="relative mx-auto flex min-h-[100svh] w-full max-w-container flex-col justify-between px-gutter pb-5 pt-[72px] md:pb-8 lg:block lg:px-gutter-lg lg:pb-0 lg:pt-0"
        style={{ perspective: '1200px' }}
      >
        {/* 1. Sand disc (neutral, cropped at bottom; center x locked to portrait = 67% on lg+) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[9svh] left-1/2 z-0 h-[35svh] w-[35svh] -translate-x-1/2 md:top-[10svh] md:h-[44svh] md:w-[44svh] lg:top-auto lg:-bottom-[18vh] lg:left-[67%] lg:h-[min(54vw,740px)] lg:w-[min(54vw,740px)]"
        >
          <div ref={discParallaxRef} className="h-full w-full rounded-full bg-hero-disc" />
        </div>

        {/* 2 & 4. Back and front floating project cards from explicit config */}
        {activeCards.map((layout, index) => {
          const card = CARDS_BY_ID[layout.id];
          if (!card) return null;
          return (
            <HeroCard
              key={card.id}
              card={card}
              rotate={layout.rotate}
              className={`pointer-events-none absolute ${
                layout.depth === 'front' ? 'z-30' : 'z-10'
              }`}
              style={{
                left: `${layout.x}%`,
                top: `${layout.y}%`,
                width: `${layout.size}%`,
                maxWidth: isDesktopLayout ? '300px' : '220px',
              }}
              scrollRef={(el) => {
                cardScrollRefs.current[index] = el;
              }}
              parallaxRef={(el) => {
                cardParallaxRefs.current[index] = el;
              }}
              floatRef={(el) => {
                cardFloatRefs.current[index] = el;
              }}
            />
          );
        })}

        {/* 3. Portrait (outer wrapper owns centering so GSAP never drifts center x from disc) */}
        <div className="relative z-20 mx-auto flex h-[35svh] w-full max-w-[260px] items-end justify-center md:h-[48svh] md:max-w-[360px] lg:pointer-events-none lg:absolute lg:bottom-0 lg:left-[67%] lg:h-[104svh] lg:max-w-none lg:w-auto lg:-translate-x-1/2">
          <div ref={portraitScrollRef} className="flex h-full items-end will-change-transform">
            <div ref={portraitParallaxRef} className="flex h-full items-end will-change-transform">
              <img
                data-hero-portrait=""
                src={portrait.src}
                alt={portrait.alt}
                width={portrait.w}
                height={portrait.h}
                fetchPriority="high"
                decoding="async"
                className="block h-full w-auto max-w-full object-contain object-bottom will-change-transform"
              />
            </div>
          </div>
        </div>

        {/* 5. Text block — constrained strictly left of portrait on lg+ */}
        <div
          ref={textScrollRef}
          className="relative z-40 mt-2 flex w-full flex-col items-start gap-2.5 md:mt-5 md:gap-4 lg:absolute lg:bottom-8 lg:left-gutter-lg lg:mt-0 lg:max-w-[490px] xl:bottom-10 xl:max-w-[520px] will-change-transform"
        >
          <p className="overflow-hidden font-mono text-[0.8125rem] uppercase leading-tight tracking-[0.12em] text-fg">
            <span data-hero-line="" className="block will-change-transform">
              HI, I&apos;M SYED SHARIQ
            </span>
          </p>

          <h1 tabIndex={-1} className="type-hero font-display font-semibold text-fg outline-none">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line="" className="block whitespace-nowrap will-change-transform">
                Systems with{' '}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-line="" className="block whitespace-nowrap will-change-transform">
                <em className="font-serif font-normal italic">depth.</em>
              </span>
            </span>
          </h1>

          <p
            aria-live="polite"
            aria-atomic="true"
            className={`type-body min-h-[3.3em] text-muted transition-opacity duration-100 ease-[var(--ease-strata)] ${
              reducedMotion || sublineVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {activeSubline}
          </p>

          <AudienceSelector />

          <Button variant="primary" href="#proof" onClick={handleSeeWork} className="mt-0.5">
            {ctaLabel}
          </Button>

          <StatStrip stats={stats} />
        </div>
      </div>

      {/* Descent overlay darkening surface as Proof slides over it */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-50 bg-hero-overlay opacity-0"
      />
    </section>
  );
}
