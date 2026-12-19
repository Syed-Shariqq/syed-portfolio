import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

const LINES = ['[sudo] password for recruiter: ********', 'Access granted.', 'Opening contact...'];

export default function HiddenTerminal({ onClose, onComplete }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? LINES.length
      : 0
  );

  useFocusTrap(dialogRef, onClose, closeRef);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = [];

    if (prefersReduced) {
      timers.push(window.setTimeout(onComplete, 250));
    } else {
      LINES.forEach((_, index) => {
        timers.push(
          window.setTimeout(
            () => {
              setVisibleCount(index + 1);
            },
            (index + 1) * 400
          )
        );
      });
      timers.push(window.setTimeout(onComplete, (LINES.length + 1) * 400));
    }

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [onComplete]);

  return (
    <div
      data-layer="core"
      className="fixed inset-0 z-50 flex items-center justify-center bg-layer/80 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Terminal"
        className="flex w-full max-w-lg flex-col gap-4 rounded-card border border-line bg-layer p-5 font-mono text-xs text-fg sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="uppercase tracking-[0.12em] text-muted">shell</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] cursor-pointer rounded-pill border border-line px-3 text-[10px] uppercase tracking-[0.1em] text-muted hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Esc
          </button>
        </div>

        <div aria-live="polite" className="flex min-h-[76px] flex-col gap-2 leading-relaxed">
          {LINES.slice(0, visibleCount).map((line) => (
            <p key={line} className="text-fg">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
