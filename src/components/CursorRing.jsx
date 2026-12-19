import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function CursorRing({ currentLayer = 'surface' }) {
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState('default'); // 'default' | 'link' | 'drag' | 'peel' | 'hidden'

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled || !ringRef.current) return undefined;

    const ring = ringRef.current;
    const xTo = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3.out' });

    const resolveMode = (target) => {
      if (!(target instanceof Element)) return 'default';
      if (window.getSelection()?.toString().trim().length > 0) return 'hidden';
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return 'hidden';
      if (target.closest('[data-cursor="peel"]')) return 'peel';
      if (target.closest('[data-cursor="zoom"]')) return 'zoom';
      if (target.closest('[data-cursor="drag"]')) return 'drag';
      if (target.closest('a, button, summary, [role="button"], [role="tab"], [role="radio"]')) {
        return 'link';
      }
      return 'default';
    };

    const onPointerMove = (event) => {
      xTo(event.clientX);
      yTo(event.clientY);
      setMode(resolveMode(event.target));
    };

    const onSelectionChange = () => {
      if (window.getSelection()?.toString().trim().length > 0) {
        setMode('hidden');
      }
    };

    const onPointerLeave = () => setMode('hidden');

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('selectionchange', onSelectionChange);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('selectionchange', onSelectionChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = mode === 'link' || mode === 'drag' || mode === 'peel' || mode === 'zoom';
  const label =
    mode === 'zoom' ? 'Zoom' : mode === 'drag' ? 'Drag' : mode === 'peel' ? 'Peel' : null;

  return (
    <div
      ref={ringRef}
      data-layer={currentLayer}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border border-fg text-fg transition-[width,height,opacity,background-color] duration-200 ease-[var(--ease-strata)] ${
        mode === 'hidden' ? 'opacity-0' : 'opacity-100'
      } ${
        label
          ? 'h-14 w-14 bg-layer/85'
          : isExpanded
            ? 'h-11 w-11 bg-transparent'
            : 'h-8 w-8 bg-transparent'
      }`}
    >
      {label && <span className="font-mono text-[9px] uppercase tracking-[0.12em]">{label}</span>}
    </div>
  );
}
