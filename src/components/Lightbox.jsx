import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';

export default function Lightbox({ slides = [], initialIndex = 0, onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [entered, setEntered] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const captionId = useId();

  useFocusTrap(dialogRef, onClose, closeRef);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.setTimeout(() => setEntered(true), 0);
      return () => window.clearTimeout(id);
    }
    const rafId = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const handleArrows = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIndex((prev) => (prev + 1) % slides.length);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    document.addEventListener('keydown', handleArrows);
    return () => document.removeEventListener('keydown', handleArrows);
  }, [slides.length]);

  const slide = slides[index];
  if (!slide) return null;

  const content = (
    <div
      data-layer="system"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-layer/90 p-4 backdrop-blur-sm transition-opacity duration-200 ease-[var(--ease-strata)] motion-reduce:transition-none ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={captionId}
        className="flex max-h-[88vh] max-w-[92vw] flex-col gap-3 rounded-card border border-line bg-layer p-3 text-fg sm:p-4"
        style={{ boxShadow: 'var(--card-shadow)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-3">
            <h2 id={captionId} className="type-mono text-fg">
              {slide.caption}
            </h2>
            <span className="type-mono text-muted tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous screenshot"
                  onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-pill border border-line font-mono text-xs text-fg hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next screenshot"
                  onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-pill border border-line font-mono text-xs text-fg hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  →
                </button>
              </>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill border border-line px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-fg hover:border-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Close
            </button>
          </div>
        </div>

        <div className="max-h-[calc(88vh-88px)] max-w-[calc(92vw-32px)] overflow-auto rounded-[10px] border border-line bg-card-chrome touch-auto">
          <img
            src={slide.src}
            alt={slide.caption}
            width={slide.w}
            height={slide.h}
            decoding="async"
            className="block max-w-none"
          />
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
