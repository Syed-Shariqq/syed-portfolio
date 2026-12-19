import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { easeStrata } from '../../lib/ease';

const PROVIDERS = [
  { id: 'gemini', label: 'Gemini', x: 222, y: 88, w: 112, h: 48 },
  { id: 'openrouter', label: 'OpenRouter', x: 378, y: 88, w: 124, h: 48 },
  { id: 'groq', label: 'Groq', x: 534, y: 88, w: 112, h: 48 },
];

const REQUEST_NODE = { x: 76, y: 88, w: 108, h: 46 };
const PENDING_NODE = { x: 378, y: 196, w: 164, h: 46 };

const MAX_LOG_LINES = 8;

const INITIAL_FAILED = {
  gemini: false,
  openrouter: false,
  groq: false,
};

function computeRunPlan(snapshot) {
  const steps = [];
  const failedVisited = [];
  let resolvedNode = null;

  for (const provider of PROVIDERS) {
    const isFirst = provider.id === 'gemini';
    steps.push({
      target: { x: provider.x, y: provider.y },
      nodeId: provider.id,
      kind: isFirst ? 'arrive' : 'hop',
      logText: isFirst ? 'Request sent to Gemini' : null,
    });

    if (snapshot[provider.id]) {
      failedVisited.push(provider.id);
      steps.push({
        target: { x: provider.x, y: provider.y },
        nodeId: provider.id,
        kind: 'fail',
        logText: `${provider.label} failed, trying next provider`,
      });
    } else {
      resolvedNode = provider.id;
      steps.push({
        target: { x: provider.x, y: provider.y },
        nodeId: provider.id,
        kind: 'resolve',
        logText: `${provider.label} returned valid output, request resolved`,
      });
      break;
    }
  }

  if (!resolvedNode) {
    resolvedNode = 'pending';
    steps.push({
      target: { x: PENDING_NODE.x, y: PENDING_NODE.y },
      nodeId: 'pending',
      kind: 'escalate',
      logText: 'All providers failed, escalated to pending review',
    });
  }

  return { steps, failedVisited, resolvedNode };
}

export default function SystemFailover() {
  const [failed, setFailed] = useState(INITIAL_FAILED);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [activeNode, setActiveNode] = useState(null);
  const [resolvedNode, setResolvedNode] = useState(null);
  const [runFailedNodes, setRunFailedNodes] = useState([]);

  const packetRef = useRef(null);
  const failedRef = useRef(INITIAL_FAILED);
  const isRunningRef = useRef(false);
  const runIdRef = useRef(0);
  const tlRef = useRef(null);

  useEffect(() => {
    failedRef.current = failed;
  }, [failed]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      tlRef.current?.kill();
    };
  }, []);

  const hidePacket = () => {
    if (packetRef.current) {
      gsap.set(packetRef.current, { opacity: 0, attr: { cx: REQUEST_NODE.x, cy: REQUEST_NODE.y } });
    }
  };

  const handleToggleProvider = (id) => {
    setFailed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      failedRef.current = next;
      return next;
    });
  };

  const handleReset = () => {
    runIdRef.current += 1;
    tlRef.current?.kill();
    tlRef.current = null;
    isRunningRef.current = false;
    failedRef.current = INITIAL_FAILED;

    setIsRunning(false);
    setFailed(INITIAL_FAILED);
    setLogs([]);
    setActiveNode(null);
    setResolvedNode(null);
    setRunFailedNodes([]);
    hidePacket();
  };

  const handleSendRequest = () => {
    if (isRunningRef.current) return;

    const currentRunId = runIdRef.current + 1;
    runIdRef.current = currentRunId;
    tlRef.current?.kill();

    const snapshot = { ...failedRef.current };
    const { steps, failedVisited, resolvedNode: finalNode } = computeRunPlan(snapshot);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setLogs([]);
    setActiveNode(null);
    setResolvedNode(null);
    setRunFailedNodes([]);

    const stepLines = [];
    let stepNum = 0;
    const makeEntry = (text) => {
      stepNum += 1;
      return { step: stepNum, text };
    };

    if (prefersReduced) {
      for (const s of steps) {
        if (s.logText) {
          stepLines.push(makeEntry(s.logText));
        }
      }
      const last = steps[steps.length - 1];
      if (packetRef.current && last) {
        gsap.set(packetRef.current, {
          opacity: 1,
          attr: { cx: last.target.x, cy: last.target.y },
        });
      }
      setRunFailedNodes(failedVisited);
      setResolvedNode(finalNode);
      setActiveNode(finalNode);
      setLogs(stepLines.slice(-MAX_LOG_LINES));
      return;
    }

    isRunningRef.current = true;
    setIsRunning(true);

    const pushLog = (text) => {
      if (runIdRef.current !== currentRunId || !text) return;
      const entry = makeEntry(text);
      setLogs((prev) => [...prev, entry].slice(-MAX_LOG_LINES));
    };

    const packet = packetRef.current;
    if (packet) {
      gsap.set(packet, {
        opacity: 1,
        attr: { cx: REQUEST_NODE.x, cy: REQUEST_NODE.y },
      });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (runIdRef.current !== currentRunId) return;
        isRunningRef.current = false;
        setIsRunning(false);
        tlRef.current = null;
      },
    });

    tlRef.current = tl;

    for (const s of steps) {
      if (s.kind === 'arrive' || s.kind === 'hop') {
        tl.to(packet, {
          attr: { cx: s.target.x, cy: s.target.y },
          duration: 0.5,
          ease: easeStrata,
          onStart: () => {
            if (runIdRef.current !== currentRunId) return;
            setActiveNode(s.nodeId);
            if (s.logText) pushLog(s.logText);
          },
        });
      } else if (s.kind === 'fail') {
        tl.call(() => {
          if (runIdRef.current !== currentRunId) return;
          setRunFailedNodes((prev) => (prev.includes(s.nodeId) ? prev : [...prev, s.nodeId]));
          pushLog(s.logText);
        });
        tl.to({}, { duration: 0.25 });
      } else if (s.kind === 'resolve') {
        tl.call(() => {
          if (runIdRef.current !== currentRunId) return;
          setResolvedNode(s.nodeId);
          setActiveNode(s.nodeId);
          pushLog(s.logText);
        });
      } else if (s.kind === 'escalate') {
        tl.to(packet, {
          attr: { cx: s.target.x, cy: s.target.y },
          duration: 0.5,
          ease: easeStrata,
          onComplete: () => {
            if (runIdRef.current !== currentRunId) return;
            setResolvedNode('pending');
            setActiveNode('pending');
            pushLog(s.logText);
          },
        });
      }
    }
  };

  return (
    <div className="flex w-full flex-col gap-4 rounded-card border border-line bg-layer p-4 sm:p-5">
      <svg
        role="img"
        aria-labelledby="failover-svg-title failover-svg-desc"
        viewBox="0 0 640 248"
        className="h-auto w-full text-fg"
      >
        <title id="failover-svg-title">SkillGate AI provider failover flow</title>
        <desc id="failover-svg-desc">
          A request flows from Request to Gemini, then OpenRouter, then Groq. If a provider fails,
          the request reroutes to the next provider. If all three fail, the request escalates to
          Pending review.
        </desc>

        {/* Connecting lines */}
        <g stroke="var(--layer-line)" strokeWidth="1.5" fill="none">
          <line x1="130" y1="88" x2="166" y2="88" />
          <line x1="278" y1="88" x2="316" y2="88" />
          <line x1="440" y1="88" x2="478" y2="88" />
          <path d="M534 112 L534 196 L460 196" strokeDasharray="4 4" />
        </g>

        {/* Arrowheads */}
        <g fill="var(--layer-muted)">
          <polygon points="166,88 159,84 159,92" />
          <polygon points="316,88 309,84 309,92" />
          <polygon points="478,88 471,84 471,92" />
          <polygon points="460,196 467,192 467,200" />
        </g>

        {/* Request node */}
        <g>
          <rect
            x={REQUEST_NODE.x - REQUEST_NODE.w / 2}
            y={REQUEST_NODE.y - REQUEST_NODE.h / 2}
            width={REQUEST_NODE.w}
            height={REQUEST_NODE.h}
            rx="10"
            fill="var(--layer-bg)"
            stroke="var(--layer-fg)"
            strokeWidth="1.5"
          />
          <text
            x={REQUEST_NODE.x}
            y={REQUEST_NODE.y + 4}
            textAnchor="middle"
            fill="var(--layer-fg)"
            className="font-mono text-[11px] uppercase tracking-[0.1em]"
          >
            Request
          </text>
        </g>

        {/* Provider nodes */}
        {PROVIDERS.map((provider) => {
          const isToggledFailed = failed[provider.id];
          const showFailed = isToggledFailed || runFailedNodes.includes(provider.id);
          const isResolved = resolvedNode === provider.id;
          const isActive = activeNode === provider.id && !showFailed;

          return (
            <g key={provider.id}>
              <rect
                x={provider.x - provider.w / 2}
                y={provider.y - provider.h / 2}
                width={provider.w}
                height={provider.h}
                rx="10"
                fill="var(--layer-bg)"
                stroke={showFailed ? 'var(--layer-muted)' : 'var(--layer-fg)'}
                strokeWidth={isResolved || isActive ? '2.25' : '1.5'}
                strokeDasharray={showFailed ? '5 4' : undefined}
              />
              {isResolved && (
                <rect
                  x={provider.x - provider.w / 2 - 4}
                  y={provider.y - provider.h / 2 - 4}
                  width={provider.w + 8}
                  height={provider.h + 8}
                  rx="13"
                  fill="none"
                  stroke="var(--layer-accent)"
                  strokeWidth="1.25"
                />
              )}
              <text
                x={provider.x}
                y={provider.y + 4}
                textAnchor="middle"
                fill={showFailed ? 'var(--layer-muted)' : 'var(--layer-fg)'}
                className="font-mono text-[11px] tracking-[0.06em]"
              >
                {provider.label}
              </text>
              {showFailed && (
                <g stroke="var(--layer-muted)" strokeWidth="2" strokeLinecap="round">
                  <line
                    x1={provider.x + provider.w / 2 - 14}
                    y1={provider.y - provider.h / 2 + 6}
                    x2={provider.x + provider.w / 2 - 6}
                    y2={provider.y - provider.h / 2 + 14}
                  />
                  <line
                    x1={provider.x + provider.w / 2 - 6}
                    y1={provider.y - provider.h / 2 + 6}
                    x2={provider.x + provider.w / 2 - 14}
                    y2={provider.y - provider.h / 2 + 14}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Pending review node */}
        <g>
          <rect
            x={PENDING_NODE.x - PENDING_NODE.w / 2}
            y={PENDING_NODE.y - PENDING_NODE.h / 2}
            width={PENDING_NODE.w}
            height={PENDING_NODE.h}
            rx="10"
            fill="var(--layer-bg)"
            stroke={resolvedNode === 'pending' ? 'var(--layer-fg)' : 'var(--layer-muted)'}
            strokeWidth={resolvedNode === 'pending' ? '2.25' : '1.5'}
            strokeDasharray={resolvedNode === 'pending' ? undefined : '5 4'}
          />
          {resolvedNode === 'pending' && (
            <rect
              x={PENDING_NODE.x - PENDING_NODE.w / 2 - 4}
              y={PENDING_NODE.y - PENDING_NODE.h / 2 - 4}
              width={PENDING_NODE.w + 8}
              height={PENDING_NODE.h + 8}
              rx="13"
              fill="none"
              stroke="var(--layer-accent)"
              strokeWidth="1.25"
            />
          )}
          <text
            x={PENDING_NODE.x}
            y={PENDING_NODE.y + 4}
            textAnchor="middle"
            fill={resolvedNode === 'pending' ? 'var(--layer-fg)' : 'var(--layer-muted)'}
            className="font-mono text-[11px] tracking-[0.06em]"
          >
            Pending review
          </text>
        </g>

        {/* Escalation label */}
        <text
          x="534"
          y="224"
          textAnchor="end"
          fill="var(--layer-muted)"
          className="font-mono text-[10px] tracking-[0.08em]"
        >
          fallback when all providers fail
        </text>

        {/* Animated packet dot (accent token only) */}
        <circle
          ref={packetRef}
          cx={REQUEST_NODE.x}
          cy={REQUEST_NODE.y}
          r="6"
          fill="var(--layer-accent)"
          opacity="0"
        />
      </svg>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={handleSendRequest}
          disabled={isRunning}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-fg bg-fg px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-layer transition-opacity duration-200 ease-[var(--ease-strata)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send request
        </button>

        {PROVIDERS.map((provider) => {
          const pressed = failed[provider.id];
          return (
            <button
              key={provider.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => handleToggleProvider(provider.id)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                pressed
                  ? 'border-fg bg-transparent text-fg border-dashed'
                  : 'border-line bg-transparent text-muted hover:border-fg hover:text-fg'
              }`}
            >
              Fail {provider.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Reset
        </button>
      </div>

      {/* Step log */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Simulation log"
        className="min-h-[84px] rounded-[10px] border border-line px-3.5 py-2.5 font-mono text-xs leading-relaxed text-muted"
      >
        {logs.length === 0 ? (
          <p>Ready. Press Send request to trace the provider order.</p>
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
        Simulation of SkillGate&apos;s provider failover. Illustrative, not live traffic.
      </p>
    </div>
  );
}
