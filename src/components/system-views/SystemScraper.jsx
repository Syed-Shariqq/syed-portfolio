import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { easeStrata } from '../../lib/ease';

const MAX_LOG_LINES = 8;
const WORKER_Y = [46, 66, 86, 106, 126, 146, 166, 186];

export default function SystemScraper() {
  const [scene, setScene] = useState('pipeline'); // 'pipeline' | 'shared-url' | 'concurrent'
  const [rowVersion, setRowVersion] = useState('N');
  const [workerBRejected, setWorkerBRejected] = useState(false);
  const [workerACommitted, setWorkerACommitted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);

  const containerRef = useRef(null);
  const batchDotRef = useRef(null);
  const workerDotRefs = useRef([]);
  const convergeProductRef = useRef(null);
  const convergeHistoryRef = useRef(null);
  const workerADotRef = useRef(null);
  const workerBDotRef = useRef(null);
  const tlRef = useRef(null);
  const isRunningRef = useRef(false);
  const runIdRef = useRef(0);
  const inViewRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const syncPlayback = () => {
      const tl = tlRef.current;
      if (!tl) return;
      if (inViewRef.current && !document.hidden) {
        tl.resume();
      } else {
        tl.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      runIdRef.current += 1;
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      tlRef.current?.kill();
    };
  }, []);

  const cancelRun = () => {
    runIdRef.current += 1;
    tlRef.current?.kill();
    tlRef.current = null;
    isRunningRef.current = false;
    setIsRunning(false);
  };

  const hideDots = () => {
    if (batchDotRef.current) gsap.set(batchDotRef.current, { opacity: 0 });
    for (const dot of workerDotRefs.current) {
      if (dot) gsap.set(dot, { opacity: 0 });
    }
    if (convergeProductRef.current) gsap.set(convergeProductRef.current, { opacity: 0 });
    if (convergeHistoryRef.current) gsap.set(convergeHistoryRef.current, { opacity: 0 });
    if (workerADotRef.current) gsap.set(workerADotRef.current, { opacity: 0 });
    if (workerBDotRef.current) gsap.set(workerBDotRef.current, { opacity: 0 });
  };

  const resetVisuals = () => {
    setRowVersion('N');
    setWorkerBRejected(false);
    setWorkerACommitted(false);
    hideDots();
  };

  const makeLogger = (runId) => {
    let step = 0;
    const initial = [];
    return {
      push(text) {
        if (runIdRef.current !== runId) return;
        step += 1;
        const entry = { step, text };
        setLogs((prev) => [...prev, entry].slice(-MAX_LOG_LINES));
      },
      collect(text) {
        step += 1;
        initial.push({ step, text });
      },
      flush() {
        setLogs(initial.slice(-MAX_LOG_LINES));
      },
    };
  };

  const handleReset = () => {
    cancelRun();
    setScene('pipeline');
    resetVisuals();
    setLogs([]);
  };

  const handleRunCycle = () => {
    if (isRunningRef.current) return;
    cancelRun();
    const runId = runIdRef.current;
    const logger = makeLogger(runId);

    setScene('pipeline');
    resetVisuals();
    setLogs([]);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      logger.collect('Scheduler triggered batch cycle (6-minute cycle in code)');
      logger.collect('Loaded page batch of 50 URLs');
      logger.collect('Fanned out across 8 worker threads');
      logger.collect('Updated shared product rows and appended price history');
      logger.flush();
      window.requestAnimationFrame(() => {
        if (runIdRef.current !== runId) return;
        if (convergeProductRef.current) {
          gsap.set(convergeProductRef.current, { opacity: 1, attr: { cx: 536, cy: 86 } });
        }
        if (convergeHistoryRef.current) {
          gsap.set(convergeHistoryRef.current, { opacity: 1, attr: { cx: 536, cy: 170 } });
        }
      });
      return;
    }

    isRunningRef.current = true;
    setIsRunning(true);

    window.requestAnimationFrame(() => {
      if (runIdRef.current !== runId) return;
      const tl = gsap.timeline({
        onComplete: () => {
          if (runIdRef.current !== runId) return;
          isRunningRef.current = false;
          setIsRunning(false);
          tlRef.current = null;
        },
      });
      tlRef.current = tl;

      const batchDot = batchDotRef.current;
      const prodDot = convergeProductRef.current;
      const histDot = convergeHistoryRef.current;

      if (batchDot) {
        tl.call(() => logger.push('Scheduler triggered batch cycle (6-minute cycle in code)'));
        tl.fromTo(
          batchDot,
          { opacity: 1, attr: { cx: 74, cy: 118 } },
          { attr: { cx: 214, cy: 118 }, duration: 0.55, ease: easeStrata }
        );
        tl.call(() => logger.push('Loaded page batch of 50 URLs'));
        tl.to(batchDot, { opacity: 0, duration: 0.15 });
      }

      tl.call(() => logger.push('Fanned out across 8 worker threads'));
      WORKER_Y.forEach((wy, idx) => {
        const dot = workerDotRefs.current[idx];
        if (!dot) return;
        tl.fromTo(
          dot,
          { opacity: 1, attr: { cx: 274, cy: 118 } },
          { attr: { cx: 368, cy: wy }, duration: 0.35, ease: easeStrata },
          '-=0.3'
        );
      });

      tl.to({}, { duration: 0.25 });

      WORKER_Y.forEach((_, idx) => {
        const dot = workerDotRefs.current[idx];
        if (!dot) return;
        tl.to(
          dot,
          {
            opacity: 0,
            attr: { cx: 438, cy: idx < 4 ? 86 : 170 },
            duration: 0.35,
            ease: easeStrata,
          },
          idx === 0 ? undefined : '<'
        );
      });

      if (prodDot && histDot) {
        tl.fromTo(
          prodDot,
          { opacity: 1, attr: { cx: 438, cy: 86 } },
          { attr: { cx: 536, cy: 86 }, duration: 0.45, ease: easeStrata },
          '<'
        );
        tl.fromTo(
          histDot,
          { opacity: 1, attr: { cx: 438, cy: 170 } },
          { attr: { cx: 536, cy: 170 }, duration: 0.45, ease: easeStrata },
          '<'
        );
      }

      tl.call(() => logger.push('Updated shared product rows and appended price history'));
    });
  };

  const handleSharedUrl = () => {
    cancelRun();
    const runId = runIdRef.current;
    const logger = makeLogger(runId);

    setScene('shared-url');
    resetVisuals();
    logger.collect('User A tracks product URL');
    logger.collect('User B tracks the same URL');
    logger.collect('Both point to one shared product row');
    logger.collect('Each URL is scraped once');
    logger.flush();
  };

  const handleConcurrentWrite = () => {
    if (isRunningRef.current) return;
    cancelRun();
    const runId = runIdRef.current;
    const logger = makeLogger(runId);

    setScene('concurrent');
    resetVisuals();
    setLogs([]);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRowVersion('N+1');
      setWorkerACommitted(true);
      setWorkerBRejected(true);
      logger.collect('Worker A and Worker B read shared row at version N');
      logger.collect('Worker A writes update, version becomes N+1');
      logger.collect(
        "Worker B write rejected on stale version, handled where the executor's future resolves"
      );
      logger.flush();
      return;
    }

    isRunningRef.current = true;
    setIsRunning(true);

    window.requestAnimationFrame(() => {
      if (runIdRef.current !== runId) return;
      const tl = gsap.timeline({
        onComplete: () => {
          if (runIdRef.current !== runId) return;
          isRunningRef.current = false;
          setIsRunning(false);
          tlRef.current = null;
        },
      });
      tlRef.current = tl;

      const dotA = workerADotRef.current;
      const dotB = workerBDotRef.current;

      tl.call(() => logger.push('Worker A and Worker B read shared row at version N'));

      if (dotA) {
        tl.fromTo(
          dotA,
          { opacity: 1, attr: { cx: 186, cy: 76 } },
          { attr: { cx: 430, cy: 118 }, duration: 0.6, ease: easeStrata }
        );
      }
      tl.call(() => {
        if (runIdRef.current !== runId) return;
        setRowVersion('N+1');
        setWorkerACommitted(true);
        logger.push('Worker A writes update, version becomes N+1');
      });

      tl.to({}, { duration: 0.25 });

      if (dotB) {
        tl.fromTo(
          dotB,
          { opacity: 1, attr: { cx: 186, cy: 168 } },
          { attr: { cx: 392, cy: 132 }, duration: 0.6, ease: easeStrata }
        );
      }
      tl.call(() => {
        if (runIdRef.current !== runId) return;
        setWorkerBRejected(true);
        logger.push(
          "Worker B write rejected on stale version, handled where the executor's future resolves"
        );
      });
    });
  };

  return (
    <div
      ref={containerRef}
      className="flex w-full flex-col gap-4 rounded-card border border-line bg-layer p-4 sm:p-5"
    >
      {/* Diagram stage */}
      {scene === 'pipeline' && (
        <svg
          role="img"
          aria-labelledby="scraper-svg-title scraper-svg-desc"
          viewBox="0 0 640 232"
          className="h-auto w-full text-fg"
        >
          <title id="scraper-svg-title">CostTrack scraper batch pipeline</title>
          <desc id="scraper-svg-desc">
            A scheduler (6-minute cycle in code) loads page batches of 50 URLs, fans work across 8
            worker threads, and updates shared product rows and price history.
          </desc>

          {/* Connections */}
          <g stroke="var(--layer-line)" strokeWidth="1.5" fill="none">
            <line x1="136" y1="118" x2="158" y2="118" />
            <line x1="274" y1="118" x2="296" y2="118" />
            <line x1="418" y1="86" x2="458" y2="86" />
            <line x1="418" y1="170" x2="458" y2="170" />
          </g>
          <g fill="var(--layer-muted)">
            <polygon points="158,118 151,114 151,122" />
            <polygon points="296,118 289,114 289,122" />
            <polygon points="458,86 451,82 451,90" />
            <polygon points="458,170 451,166 451,174" />
          </g>

          {/* Scheduler */}
          <rect
            x="14"
            y="84"
            width="122"
            height="68"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="75"
            y="112"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.06em]"
          >
            Scheduler
          </text>
          <text
            x="75"
            y="130"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[8px]"
          >
            (6-min cycle in code)
          </text>

          {/* Batches of 50 */}
          <rect
            x="158"
            y="84"
            width="116"
            height="68"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="216"
            y="112"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.06em]"
          >
            Page batches
          </text>
          <text
            x="216"
            y="130"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px]"
          >
            of 50
          </text>

          {/* 8 worker threads */}
          <rect
            x="296"
            y="24"
            width="122"
            height="184"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="357"
            y="38"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[8px] uppercase tracking-[0.06em]"
          >
            8 worker threads
          </text>
          {WORKER_Y.map((wy, idx) => (
            <rect
              key={wy}
              x="312"
              y={wy - 6}
              width="90"
              height="12"
              rx="4"
              fill="none"
              stroke="var(--layer-line)"
              strokeWidth="1.25"
              aria-label={`Worker slot ${idx + 1}`}
            />
          ))}

          {/* Shared product rows */}
          <rect
            x="458"
            y="50"
            width="164"
            height="72"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="540"
            y="82"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.06em]"
          >
            Shared product
          </text>
          <text
            x="540"
            y="98"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.06em]"
          >
            rows
          </text>

          {/* Price history */}
          <rect
            x="458"
            y="134"
            width="164"
            height="72"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="540"
            y="174"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.06em]"
          >
            Price history
          </text>

          {/* Dots */}
          <circle ref={batchDotRef} cx="74" cy="118" r="5" fill="var(--layer-accent)" opacity="0" />
          {WORKER_Y.map((wy, idx) => (
            <circle
              key={`dot-${wy}`}
              ref={(el) => {
                workerDotRefs.current[idx] = el;
              }}
              cx="368"
              cy={wy}
              r="3.5"
              fill="var(--layer-accent)"
              opacity="0"
            />
          ))}
          <circle
            ref={convergeProductRef}
            cx="536"
            cy="86"
            r="5"
            fill="var(--layer-accent)"
            opacity="0"
          />
          <circle
            ref={convergeHistoryRef}
            cx="536"
            cy="170"
            r="5"
            fill="var(--layer-accent)"
            opacity="0"
          />
        </svg>
      )}

      {scene === 'shared-url' && (
        <svg
          role="img"
          aria-labelledby="shared-svg-title shared-svg-desc"
          viewBox="0 0 640 232"
          className="h-auto w-full text-fg"
        >
          <title id="shared-svg-title">Two users tracking the same URL</title>
          <desc id="shared-svg-desc">
            User A and User B both reference one shared product row so each URL is scraped once.
          </desc>

          <g stroke="var(--layer-line)" strokeWidth="1.5" fill="none">
            <path d="M188 74 L322 114" />
            <path d="M188 158 L322 118" />
          </g>
          <g fill="var(--layer-muted)">
            <polygon points="322,114 314,108 315,116" />
            <polygon points="322,118 315,116 314,124" />
          </g>

          <rect
            x="38"
            y="46"
            width="150"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="113"
            y="78"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
          >
            User A
          </text>

          <rect
            x="38"
            y="130"
            width="150"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x="113"
            y="162"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
          >
            User B
          </text>

          <rect
            x="322"
            y="70"
            width="278"
            height="92"
            rx="12"
            fill="var(--layer-bg)"
            stroke="var(--layer-accent)"
            strokeWidth="1.75"
          />
          <text
            x="461"
            y="108"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
          >
            Shared product row
          </text>
          <text
            x="461"
            y="130"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[10px]"
          >
            Each URL is scraped once
          </text>
        </svg>
      )}

      {scene === 'concurrent' && (
        <svg
          role="img"
          aria-labelledby="concurrent-svg-title concurrent-svg-desc"
          viewBox="0 0 640 232"
          className="h-auto w-full text-fg"
        >
          <title id="concurrent-svg-title">Optimistic locking concurrent write simulation</title>
          <desc id="concurrent-svg-desc">
            Worker A and Worker B read the same shared product row at version N. Worker A writes and
            bumps the version to N+1. Worker B write is rejected on the stale version and handled
            where the executor future resolves. No retry is performed.
          </desc>

          <g stroke="var(--layer-line)" strokeWidth="1.5" fill="none">
            <path d="M186 76 L392 104" />
            <path d="M186 168 L392 132" strokeDasharray={workerBRejected ? '5 4' : undefined} />
          </g>

          {/* Worker A */}
          <rect
            x="36"
            y="48"
            width="150"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth={workerACommitted ? '2.25' : '1.5'}
          />
          <text
            x="111"
            y="72"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            Worker A
          </text>
          <text
            x="111"
            y="90"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px]"
          >
            {workerACommitted ? 'committed' : 'read vN'}
          </text>

          {/* Worker B */}
          <rect
            x="36"
            y="140"
            width="150"
            height="56"
            rx="10"
            fill="var(--layer-bg)"
            stroke={workerBRejected ? 'var(--layer-muted)' : 'var(--layer-fg)'}
            strokeWidth="1.5"
            strokeDasharray={workerBRejected ? '5 4' : undefined}
          />
          <text
            x="111"
            y="164"
            textAnchor="middle"
            fill={workerBRejected ? 'var(--layer-muted)' : 'var(--layer-fg)'}
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            Worker B
          </text>
          <text
            x="111"
            y="182"
            textAnchor="middle"
            fill="var(--layer-muted)"
            className="font-mono text-[9px]"
          >
            {workerBRejected ? 'rejected (stale vN)' : 'read vN'}
          </text>

          {workerBRejected && (
            <g stroke="var(--layer-muted)" strokeWidth="2" strokeLinecap="round">
              <line x1="384" y1="124" x2="400" y2="140" />
              <line x1="400" y1="124" x2="384" y2="140" />
            </g>
          )}

          {/* Shared row with @Version */}
          <rect
            x="392"
            y="68"
            width="210"
            height="98"
            rx="12"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.75"
          />
          <text
            x="497"
            y="102"
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[10px] uppercase tracking-[0.08em]"
          >
            Shared product row
          </text>
          <text
            x="497"
            y="128"
            textAnchor="middle"
            fill="var(--layer-accent)"
            className="font-mono text-sm"
          >
            @Version = {rowVersion}
          </text>

          <circle
            ref={workerADotRef}
            cx="186"
            cy="76"
            r="5"
            fill="var(--layer-accent)"
            opacity="0"
          />
          <circle
            ref={workerBDotRef}
            cx="186"
            cy="168"
            r="5"
            fill="var(--layer-muted)"
            opacity="0"
          />
        </svg>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={handleRunCycle}
          disabled={isRunning}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-fg bg-fg px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-layer transition-opacity duration-200 ease-[var(--ease-strata)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          Run cycle
        </button>

        <button
          type="button"
          onClick={handleSharedUrl}
          className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border px-3.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            scene === 'shared-url'
              ? 'border-fg text-fg'
              : 'border-line text-muted hover:border-fg hover:text-fg'
          }`}
        >
          Two users track the same URL
        </button>

        <button
          type="button"
          onClick={handleConcurrentWrite}
          disabled={isRunning}
          className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border px-3.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
            scene === 'concurrent'
              ? 'border-fg text-fg'
              : 'border-line text-muted hover:border-fg hover:text-fg'
          }`}
        >
          Simulate concurrent write
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Reset
        </button>
      </div>

      {/* Log panel */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Scraper simulation log"
        className="min-h-[84px] rounded-[10px] border border-line px-3.5 py-2.5 font-mono text-xs leading-relaxed text-muted"
      >
        {logs.length === 0 ? (
          <p>Ready. Choose an action above to trace the scraper design.</p>
        ) : (
          <ol className="flex flex-col gap-1">
            {logs.map((entry) => (
              <li key={entry.step} className="flex items-start gap-3">
                <span className="shrink-0 tabular-nums text-muted">{entry.step}.</span>
                <span className="text-fg">{entry.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="type-mono text-[10px] leading-snug text-muted">
        Simulation of CostTrack&apos;s design. Illustrative, not live traffic.
      </p>
    </div>
  );
}
