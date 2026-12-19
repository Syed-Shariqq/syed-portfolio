import { useEffect, useRef, useState } from 'react';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function isScrambleAllowed() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  );
}

export default function ScrambleLabel({ text, className = '' }) {
  const [scrambled, setScrambled] = useState(null);
  const frameRef = useRef(null);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const trigger = () => {
    if (!isScrambleAllowed()) return;
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    const duration = 400;
    const start = performance.now();
    const chars = text.split('');

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      if (progress >= 1) {
        setScrambled(null);
        frameRef.current = null;
        return;
      }

      const settled = Math.floor(progress * chars.length);
      const next = chars
        .map((ch, idx) => {
          if (idx < settled || !/[A-Za-z]/.test(ch)) return ch;
          return LETTERS[Math.floor(Math.random() * LETTERS.length)];
        })
        .join('');

      setScrambled(next);
      frameRef.current = window.requestAnimationFrame(tick);
    };

    frameRef.current = window.requestAnimationFrame(tick);
  };

  return (
    <span
      aria-label={text}
      onMouseEnter={trigger}
      onFocus={trigger}
      className={`tabular-nums ${className}`}
    >
      <span aria-hidden="true">{scrambled ?? text}</span>
    </span>
  );
}
