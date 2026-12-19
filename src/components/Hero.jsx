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
    position: 'hidden lg:block top-[10%] left-[4%] w-[16vw] max-w-[215px] z-10',
    floatDuration: 7.6,
    floatDelay: 0.2,
    scrollEnd: { y: 78, scale: 0.96 },
  },
  {
    id: 'costtrack-analytics',
    depth: 'back',
    position: 'hidden lg:block top-[13%] right-[9%] xl:right-[10%] w-[17vw] max-w-[235px] z-10',
    floatDuration: 8.8,
    floatDelay: 1.1,
    scrollEnd: { y: 92, scale: 0.95 },
  },
  // Front cards (larger, overlapping portrait edges; 2 peek on mobile/tablet)
  {
    id: 'skillgate-result',
    depth: 'front',
    position:
      'top-[11svh] -left-[10vw] w-[36vw] max-w-[190px] md:top-[14svh] md:left-[2vw] md:w-[24vw] md:max-w-[210px] lg:top-[24%] lg:left-auto lg:right-[14%] xl:right-[13%] lg:w-[15vw] lg:max-w-[215px] z-30',
    floatDuration: 6.4,
    floatDelay: 0.3,
    scrollEnd: { x: 115, y: -44, scale: 1.14, opacity: 0 },
    mobileScrollEnd: { x: -90, y: -36, scale: 1.12, opacity: 0 },
  },
  {
    id: 'costtrack-landing',
    depth: 'front',
    position:
      'top-[18svh] -right-[10vw] w-[38vw] max-w-[205px] md:top-[22svh] md:right-[2vw] md:w-[26vw] md:max-w-[225px] lg:top-[44%] lg:right-[5%] xl:right-[6%] lg:w-[19vw] lg:max-w-[265px] z-30',
    floatDuration: 7.1,
    floatDelay: 1.7,
    scrollEnd: { x: 155, y: -56, scale: 1.18, opacity: 0 },
  },
  {
    id: 'skillgate-assessment',
    depth: 'front',
    position: 'hidden lg:block bottom-[7%] right-[11%] xl:right-[12%] w-[18vw] max-w-[245px] z-30',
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
        const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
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
      className="relative z-10 min-h-[100svh] overflow-clip bg-layer text-fg lg:sticky lg:top-0"
    >
      <div
        className="relative mx-auto flex min-h-[100svh] w-full max-w-container flex-col justify-between px-gutter pb-5 pt-[72px] md:pb-8 lg:block lg:px-gutter-lg lg:pb-0 lg:pt-0"
        style={{ perspective: '1200px' }}
      >
        {/* 1. Sand disc (neutral, cropped at bottom) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[9svh] left-1/2 z-0 h-[36svh] w-[36svh] -translate-x-1/2 md:top-[10svh] md:h-[44svh] md:w-[44svh] lg:top-auto lg:-bottom-[18vh] lg:left-[64%] lg:h-[min(58vw,780px)] lg:w-[min(58vw,780px)]"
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

        {/* 3. Portrait (real cutout proportions, bottom-aligned; headroom sits above fold) */}
        <div
          ref={portraitScrollRef}
          className="relative z-20 mx-auto flex h-[38svh] w-full max-w-[260px] items-end justify-center md:h-[48svh] md:max-w-[360px] lg:pointer-events-none lg:absolute lg:bottom-0 lg:left-[64%] lg:h-[108svh] lg:max-w-none lg:w-auto lg:-translate-x-1/2 will-change-transform"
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

        {/* 5. Text block — constrained strictly left of portrait on lg+ */}
        <div
          ref={textScrollRef}
          className="relative z-40 mt-3 flex w-full flex-col items-start gap-2.5 md:mt-5 md:gap-4 lg:absolute lg:bottom-8 lg:left-gutter-lg lg:mt-0 lg:max-w-[490px] xl:bottom-10 xl:max-w-[520px] will-change-transform"
        >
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
