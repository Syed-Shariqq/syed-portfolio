import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function SystemIsolation() {
  const containerRef = useRef(null);
  const candidateDotRef = useRef(null);
  const recruiterDotRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const candidateDot = candidateDotRef.current;
      const recruiterDot = recruiterDotRef.current;
      if (!candidateDot || !recruiterDot) return undefined;

      const candidateTl = gsap.timeline({ repeat: -1 });
      candidateTl
        .fromTo(
          candidateDot,
          { attr: { cx: 148, cy: 76 } },
          { attr: { cx: 318, cy: 76 }, duration: 2.6, ease: 'none' }
        )
        .to(candidateDot, {
          attr: { cx: 556, cy: 76 },
          duration: 3.4,
          ease: 'none',
        });

      const recruiterTl = gsap.fromTo(
        recruiterDot,
        { attr: { cx: 148, cy: 184 } },
        {
          attr: { cx: 556, cy: 184 },
          duration: 6,
          repeat: -1,
          ease: 'none',
        }
      );

      let inView = true;

      const syncPlayback = () => {
        if (inView && !document.hidden) {
          candidateTl.resume();
          recruiterTl.resume();
        } else {
          candidateTl.pause();
          recruiterTl.pause();
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncPlayback();
        },
        { threshold: 0.05 }
      );

      observer.observe(container);
      document.addEventListener('visibilitychange', syncPlayback);

      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncPlayback);
        candidateTl.kill();
        recruiterTl.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex w-full flex-col gap-4 rounded-card border border-line bg-layer p-4 sm:p-5"
    >
      <svg
        role="img"
        aria-labelledby="isolation-svg-title isolation-svg-desc"
        viewBox="0 0 640 250"
        className="h-auto w-full text-fg"
      >
        <title id="isolation-svg-title">SkillGate candidate and recruiter isolation flow</title>
        <desc id="isolation-svg-desc">
          Two lanes access Postgres across a row-level security boundary. Anonymous candidates pass
          through an Edge Function using a signed HS256 session token with 4-hour expiry before
          reaching Postgres. Authenticated recruiters connect to Postgres directly under row-level
          security.
        </desc>

        {/* RLS boundary */}
        <line
          x1="448"
          y1="26"
          x2="448"
          y2="220"
          stroke="var(--layer-muted)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x="448"
          y="236"
          textAnchor="middle"
          fill="var(--layer-muted)"
          className="font-mono text-[10px] tracking-[0.06em]"
        >
          Row-level security on every public table
        </text>

        {/* Lane lines */}
        <g stroke="var(--layer-line)" strokeWidth="1.5" fill="none">
          <line x1="158" y1="76" x2="224" y2="76" />
          <line x1="412" y1="76" x2="492" y2="76" />
          <line x1="158" y1="184" x2="492" y2="184" />
        </g>

        {/* Arrowheads */}
        <g fill="var(--layer-muted)">
          <polygon points="224,76 217,72 217,80" />
          <polygon points="492,76 485,72 485,80" />
          <polygon points="492,184 485,180 485,188" />
        </g>

        {/* Anonymous candidate */}
        <g>
          <rect
            x="16"
            y="48"
            width="142"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="87"
            y="72"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            Anonymous
          </text>
          <text
            x="87"
            y="88"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            candidate
          </text>
        </g>

        {/* Edge Function */}
        <g>
          <rect
            x="224"
            y="40"
            width="188"
            height="72"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="318"
            y="66"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
          >
            Edge Function
          </text>
          <text
            x="318"
            y="84"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px] tracking-[0.03em]"
          >
            signed session token, HS256
          </text>
          <text
            x="318"
            y="98"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px] tracking-[0.03em]"
          >
            4-hour expiry
          </text>
        </g>

        {/* Recruiter */}
        <g>
          <rect
            x="16"
            y="156"
            width="142"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="87"
            y="180"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            Recruiter
          </text>
          <text
            x="87"
            y="196"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px] tracking-[0.04em]"
          >
            (authenticated)
          </text>
        </g>

        {/* Postgres */}
        <g>
          <rect
            x="492"
            y="48"
            width="132"
            height="164"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="558"
            y="134"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.1em]"
          >
            Postgres
          </text>
        </g>

        {/* Animated lane dots (resting positions visible under reduced motion) */}
        <circle ref={candidateDotRef} cx="318" cy="76" r="5" fill="var(--layer-accent)" />
        <circle ref={recruiterDotRef} cx="318" cy="184" r="5" fill="var(--layer-accent)" />
      </svg>

      <p className="type-mono text-[10px] leading-snug text-muted">
        Candidates never write to tables directly.
      </p>
    </div>
  );
}
