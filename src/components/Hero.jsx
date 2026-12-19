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

const CARD_LAYOUTS = [
  // Back cards (smaller, behind portrait, desktop only)
  {
    id: 'skillgate-dashboard',
    depth: 'back',
    position: 'hidden md:block top-[11%] left-[4%] lg:left-[6%] w-[18vw] max-w-[240px] z-10',
    floatDuration: 7.6,
    floatDelay: 0.2,
    scrollEnd: { y: 78, scale: 0.96 },
  },
  {
    id: 'costtrack-analytics',
    depth: 'back',
    position: 'hidden md:block top-[13%] right-[11%] lg:right-[13%] w-[19vw] max-w-[255px] z-10',
    floatDuration: 8.8,
    floatDelay: 1.1,
    scrollEnd: { y: 92, scale: 0.95 },
  },
  // Front cards (larger, overlapping portrait edges; 2 peek on mobile)
  {
    id: 'skillgate-result',
    depth: 'front',
    position:
      'top-[16svh] -left-[10vw] w-[42vw] max-w-[240px] md:top-[22%] md:left-auto md:right-[21%] lg:right-[20%] md:w-[17vw] z-30',
    floatDuration: 6.4,
    floatDelay: 0.3,
    scrollEnd: { x: 115, y: -44, scale: 1.14, opacity: 0 },
    mobileScrollEnd: { x: -90, y: -36, scale: 1.12, opacity: 0 },
  },
  {
    id: 'costtrack-landing',
    depth: 'front',
    position:
      'top-[28svh] -right-[10vw] w-[44vw] max-w-[305px] md:top-[42%] md:right-[7%] lg:right-[9%] md:w-[22vw] z-30',
    floatDuration: 7.1,
    floatDelay: 1.7,
    scrollEnd: { x: 155, y: -56, scale: 1.18, opacity: 0 },
  },
  {
    id: 'skillgate-assessment',
    depth: 'front',
    position: 'hidden md:block bottom-[8%] right-[16%] lg:right-[19%] w-[21vw] max-w-[290px] z-30',
    floatDuration: 8.2,
    floatDelay: 0.9,
    scrollEnd: { x: 120, y: -76, scale: 1.16, opacity: 0 },
  },
];

export default function Hero() {
  const { mode } = useMode();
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

        // Load sequence (all <= 0.9s with cubic-bezier(0.22, 1, 0.36, 1))
        gsap.to('[data-hero-line]', {
          y: 0,
          duration: 0.8,
          stagger: 0.06,
          ease: easeStrata,
          clearProps: 'transform',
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
          CARD_LAYOUTS.forEach((layout, index) => {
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
        const isDesktop = window.matchMedia('(min-width: 768px)').matches;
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

          CARD_LAYOUTS.forEach((layout, index) => {
            const scrollEl = cardScrollRefs.current[index];
            if (!scrollEl) return;
            const target =
              !isDesktop && layout.mobileScrollEnd ? layout.mobileScrollEnd : layout.scrollEnd;
            descentTl.to(
              scrollEl,
              {
                ...target,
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
        const finePointerQuery = window.matchMedia('(min-width: 768px) and (pointer: fine)');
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

          const cardSetters = CARD_LAYOUTS.map((layout, index) => {
            const el = cardParallaxRefs.current[index];
            if (!el) return null;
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
    { scope: heroRef }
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
      className="relative z-10 min-h-[100svh] overflow-clip bg-layer text-fg md:sticky md:top-0"
    >
      <div
        className="relative mx-auto flex min-h-[100svh] w-full max-w-container flex-col justify-between px-gutter pb-10 pt-20 md:block md:px-gutter-lg md:pb-0 md:pt-0"
        style={{ perspective: '1200px' }}
      >
        {/* 1. Sand disc (neutral, cropped at bottom) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[14svh] left-1/2 z-0 h-[56svh] w-[56svh] -translate-x-1/2 md:top-auto md:-bottom-[18vh] md:h-[min(82vw,840px)] md:w-[min(82vw,840px)]"
        >
          <div ref={discParallaxRef} className="h-full w-full rounded-full bg-hero-disc" />
        </div>

        {/* 2 & 4. Back and front floating project cards */}
        {CARD_LAYOUTS.map((layout, index) => {
          const card = CARDS_BY_ID[layout.id];
          if (!card) return null;
          return (
            <HeroCard
              key={card.id}
              card={card}
              className={`pointer-events-none absolute ${layout.position}`}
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

        {/* 3. Portrait (4:5 reserved aspect ratio to prevent CLS) */}
        <div
          ref={portraitScrollRef}
          className="relative z-20 mx-auto mt-auto flex h-[54svh] w-full max-w-[340px] items-end justify-center md:pointer-events-none md:absolute md:bottom-0 md:left-1/2 md:mt-0 md:h-[88svh] md:max-w-none md:w-auto md:-translate-x-1/2 will-change-transform"
        >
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

        {/* 5. Text block */}
        <div
          ref={textScrollRef}
          className="relative z-40 mt-6 flex flex-col items-start gap-4 md:absolute md:bottom-8 md:left-gutter-lg md:mt-0 md:max-w-[46%] lg:bottom-10 will-change-transform"
        >
          <h1 className="type-hero font-display font-semibold text-fg">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line="" className="block will-change-transform">
                Systems with{' '}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-line="" className="block will-change-transform">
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
