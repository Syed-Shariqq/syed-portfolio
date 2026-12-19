import { useEffect, useRef, useState } from 'react';

const MAX_LOG_LINES = 8;
const COOLDOWN_SIM_SECONDS = 60;
const BLOCK_SIM_SECONDS = 420;
const MAX_ATTEMPTS = 3;

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function SystemAuth() {
  const [otpActive, setOtpActive] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [blockLeft, setBlockLeft] = useState(0);
  const [codeInput, setCodeInput] = useState('');
  const [logs, setLogs] = useState([]);

  const stepRef = useRef(0);
  const blockedRef = useRef(false);
  const otpActiveRef = useRef(false);
  const cooldownRef = useRef(0);
  const blockRef = useRef(0);
  const attemptsRef = useRef(0);
  const cooldownTimerRef = useRef(null);
  const blockTimerRef = useRef(null);

  const clearTimers = () => {
    if (cooldownTimerRef.current !== null) {
      window.clearInterval(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    if (blockTimerRef.current !== null) {
      window.clearInterval(blockTimerRef.current);
      blockTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const pushLog = (text) => {
    stepRef.current += 1;
    const entry = { step: stepRef.current, text };
    setLogs((prev) => [...prev, entry].slice(-MAX_LOG_LINES));
  };

  const resetAllKeys = () => {
    clearTimers();
    otpActiveRef.current = false;
    cooldownRef.current = 0;
    blockRef.current = 0;
    attemptsRef.current = 0;
    blockedRef.current = false;

    setOtpActive(false);
    setCooldownLeft(0);
    setAttempts(0);
    setBlockLeft(0);
    setCodeInput('');
  };

  const handleReset = () => {
    resetAllKeys();
    stepRef.current = 0;
    setLogs([]);
  };

  const startCooldown = () => {
    if (cooldownTimerRef.current !== null) {
      window.clearInterval(cooldownTimerRef.current);
    }
    cooldownRef.current = COOLDOWN_SIM_SECONDS;
    setCooldownLeft(COOLDOWN_SIM_SECONDS);

    cooldownTimerRef.current = window.setInterval(() => {
      cooldownRef.current = Math.max(0, cooldownRef.current - 10);
      setCooldownLeft(cooldownRef.current);
      if (cooldownRef.current === 0) {
        window.clearInterval(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
        pushLog('cooldown key expired automatically');
      }
    }, 500);
  };

  const startBlock = () => {
    if (blockTimerRef.current !== null) {
      window.clearInterval(blockTimerRef.current);
    }
    if (cooldownTimerRef.current !== null) {
      window.clearInterval(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }

    otpActiveRef.current = false;
    cooldownRef.current = 0;
    blockRef.current = BLOCK_SIM_SECONDS;
    blockedRef.current = true;

    setOtpActive(false);
    setCooldownLeft(0);
    setBlockLeft(BLOCK_SIM_SECONDS);

    blockTimerRef.current = window.setInterval(() => {
      blockRef.current = Math.max(0, blockRef.current - 60);
      setBlockLeft(blockRef.current);
      if (blockRef.current === 0) {
        window.clearInterval(blockTimerRef.current);
        blockTimerRef.current = null;
        blockedRef.current = false;
        attemptsRef.current = 0;
        setAttempts(0);
        pushLog('block and attempts keys expired automatically');
      }
    }, 700);
  };

  const handleRequestOtp = () => {
    if (blockedRef.current || cooldownRef.current > 0) return;

    otpActiveRef.current = true;
    attemptsRef.current = 0;
    setOtpActive(true);
    setAttempts(0);
    setCodeInput('');
    pushLog('OTP issued in Redis; 1-minute cooldown started (time accelerated)');
    startCooldown();
  };

  const handleSubmitCode = (event) => {
    event.preventDefault();
    if (blockedRef.current) return;
    if (!otpActiveRef.current) {
      pushLog('Request an OTP first');
      return;
    }
    if (codeInput.trim().length !== 6) {
      pushLog('Enter a 6-digit code to verify');
      return;
    }
    resetAllKeys();
    pushLog('OTP verified. Keys cleared from Redis.');
  };

  const handleWrongCode = () => {
    if (blockedRef.current) return;
    if (!otpActiveRef.current) {
      pushLog('Request an OTP first');
      return;
    }

    const nextAttempts = attemptsRef.current + 1;
    attemptsRef.current = nextAttempts;
    setAttempts(nextAttempts);

    if (nextAttempts >= MAX_ATTEMPTS) {
      pushLog('3 wrong attempts reached. Locked for 7 minutes (time accelerated).');
      startBlock();
    } else {
      pushLog(
        `Wrong code (attempt ${nextAttempts} of 3). Failed attempts cause no extra database writes.`
      );
    }
  };

  const isBlocked = blockLeft > 0;
  const isCooldown = cooldownLeft > 0;

  return (
    <div className="flex w-full flex-col gap-4 rounded-card border border-line bg-layer p-4 sm:p-5">
      {/* Redis keys state */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Redis keys state">
        <div
          className={`flex flex-col gap-1 rounded-[10px] border p-3 ${
            otpActive ? 'border-fg' : 'border-line'
          }`}
        >
          <span className="type-mono text-[10px] text-muted">otp</span>
          <span className="font-mono text-xs text-fg">
            {otpActive ? 'active · expiring' : 'absent'}
          </span>
        </div>

        <div
          className={`flex flex-col gap-1 rounded-[10px] border p-3 ${
            isCooldown ? 'border-fg' : 'border-line'
          }`}
        >
          <span className="type-mono text-[10px] text-muted">cooldown</span>
          <span className="font-mono text-xs text-fg tabular-nums">
            {isCooldown ? `${formatClock(cooldownLeft)}` : 'absent'}
          </span>
          {isCooldown && <span className="font-mono text-[9px] text-muted">time accelerated</span>}
        </div>

        <div
          className={`flex flex-col gap-1 rounded-[10px] border p-3 ${
            attempts > 0 ? 'border-fg' : 'border-line'
          }`}
        >
          <span className="type-mono text-[10px] text-muted">attempts</span>
          <span className="font-mono text-xs text-fg tabular-nums">
            {attempts} / {MAX_ATTEMPTS}
          </span>
        </div>

        <div
          className={`flex flex-col gap-1 rounded-[10px] border p-3 ${
            isBlocked ? 'border-fg border-dashed' : 'border-line'
          }`}
        >
          <span className="type-mono text-[10px] text-muted">block</span>
          <span className="font-mono text-xs text-fg tabular-nums">
            {isBlocked ? `${formatClock(blockLeft)}` : 'absent'}
          </span>
          {isBlocked && <span className="font-mono text-[9px] text-muted">time accelerated</span>}
        </div>
      </div>

      {/* Controls */}
      <form onSubmit={handleSubmitCode} className="flex flex-col gap-3 border-t border-line pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRequestOtp}
            disabled={isBlocked || isCooldown}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-fg bg-fg px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-layer transition-opacity duration-200 ease-[var(--ease-strata)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Request OTP
          </button>

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={codeInput}
            onChange={(event) => setCodeInput(event.target.value.replace(/\D/g, '').slice(0, 6))}
            disabled={!otpActive || isBlocked}
            aria-label="Fake 6-digit OTP code"
            placeholder="6-digit OTP"
            className="min-h-[44px] w-36 rounded-pill border border-line bg-transparent px-4 font-mono text-xs tracking-[0.16em] text-fg placeholder:text-muted placeholder:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!otpActive || isBlocked}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-fg transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Verify
          </button>

          <button
            type="button"
            onClick={handleWrongCode}
            disabled={isBlocked}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit wrong code
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line bg-transparent px-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted transition-colors duration-200 ease-[var(--ease-strata)] hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Log panel */}
      <div
        role="log"
        aria-live="polite"
        aria-label="OTP simulation log"
        className="min-h-[84px] rounded-[10px] border border-line px-3.5 py-2.5 font-mono text-xs leading-relaxed text-muted"
      >
        {logs.length === 0 ? (
          <p>Ready. Request an OTP to inspect cooldown, lockout, and self-expiring keys.</p>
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

      <div className="flex flex-col gap-1">
        <p className="type-mono text-[10px] leading-snug text-fg">
          Failed attempts cause no extra database writes.
        </p>
        <p className="type-mono text-[10px] leading-snug text-muted">
          Simulation of CostTrack&apos;s design. Illustrative, not live traffic.
        </p>
      </div>
    </div>
  );
}
