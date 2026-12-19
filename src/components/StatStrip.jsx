import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { easeStrata } from '../lib/ease';

export default function StatStrip({ stats = [] }) {
  const stripRef = useRef(null);
  const valueRefs = useRef([]);
  const hasAnimatedRef = useRef(false);

  const verifiedStats = useMemo(
    () => stats.filter((stat) => Boolean(stat && stat.verified === true)),
    [stats]
  );

  useEffect(() => {
    const el = stripRef.current;
    if (!el || verifiedStats.length === 0) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const writeFinalValues = () => {
      verifiedStats.forEach((stat, index) => {
        const node = valueRefs.current[index];
        if (node) {
          node.textContent = stat.value;
        }
      });
    };

    if (prefersReduced || hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      writeFinalValues();
      return undefined;
    }

    let tweens = [];

    const runCountUp = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      tweens = verifiedStats.map((stat, index) => {
        const node = valueRefs.current[index];
        if (!node) return null;

        if (typeof stat.numericValue !== 'number') {
          node.textContent = stat.value;
          return null;
        }

        const proxy = { current: 0 };
        node.textContent = `0${stat.suffix ?? ''}`;

        return gsap.to(proxy, {
          current: stat.numericValue,
          duration: 0.9,
          ease: easeStrata,
          onUpdate: () => {
            node.textContent = `${Math.round(proxy.current)}${stat.suffix ?? ''}`;
          },
          onComplete: () => {
            node.textContent = stat.value;
          },
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          runCountUp();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      for (const tween of tweens) {
        if (tween) tween.kill();
      }
    };
  }, [verifiedStats]);

  if (verifiedStats.length === 0) {
    return null;
  }

  return (
    <dl
      ref={stripRef}
      className="grid w-full grid-cols-2 gap-x-5 gap-y-2.5 border-t border-line pt-3 md:grid-cols-4 lg:grid-cols-2 lg:max-w-[460px] lg:gap-x-6 lg:gap-y-3"
    >
      {verifiedStats.map((stat, index) => (
        <div key={stat.id} className="flex flex-col gap-0.5">
          <dd
            ref={(el) => {
              valueRefs.current[index] = el;
            }}
            className="font-display text-lg font-semibold leading-tight tracking-tight text-fg tabular-nums opacity-100 md:text-2xl"
          >
            {stat.value}
          </dd>
          <dt className="type-mono text-[10px] leading-snug text-muted opacity-100 md:text-[11px]">
            {stat.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}
