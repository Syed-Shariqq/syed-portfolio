import { useEffect, useRef, useState } from 'react';

export default function Gallery({ slides = [], projectName = 'Project' }) {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || slides.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIndex = null;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idx = Number(entry.target.getAttribute('data-slide-index'));
            if (!Number.isNaN(idx)) {
              bestRatio = entry.intersectionRatio;
              bestIndex = idx;
            }
          }
        }
        if (bestIndex !== null) {
          setActiveIndex(bestIndex);
        }
      },
      {
        root: track,
        threshold: [0.5, 0.75, 0.9],
      }
    );

    for (const el of slideRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [slides.length]);

  const scrollToSlide = (index) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    const slide = slideRefs.current[clamped];
    const track = trackRef.current;
    if (!slide || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: slide.offsetLeft,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    setActiveIndex(clamped);
  };

  const handleKeyDown = (event) => {
    if (slides.length <= 1) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToSlide(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToSlide(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      scrollToSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollToSlide(slides.length - 1);
    }
  };

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[16/10] min-h-[320px] w-full items-center justify-center rounded-card border border-line bg-layer px-6 text-center">
        <p className="type-mono text-muted">No screenshots available</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${projectName} screenshots`}
        data-cursor="drag"
        onKeyDown={handleKeyDown}
        className="no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {slides.map((slide, index) => (
          <figure
            key={slide.id}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            data-slide-index={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`Screenshot ${index + 1} of ${slides.length}: ${slide.caption}`}
            className="flex w-full shrink-0 snap-center flex-col gap-3"
          >
            <div className="flex w-full flex-col overflow-hidden rounded-card border border-line bg-layer">
              <div
                aria-hidden="true"
                className="flex h-6 shrink-0 items-center gap-1.5 border-b border-line px-3"
              >
                <span className="h-2 w-2 rounded-full bg-line" />
                <span className="h-2 w-2 rounded-full bg-line" />
                <span className="h-2 w-2 rounded-full bg-line" />
              </div>
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={slide.src}
                  alt={slide.caption}
                  width={slide.w}
                  height={slide.h}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full object-cover"
                />
              </div>
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-0.5">
              <span className="type-mono text-muted">{slide.caption}</span>
              <span className="type-mono shrink-0 text-muted tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1" aria-label="Screenshot pagination">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to screenshot ${index + 1}: ${slide.caption}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => scrollToSlide(index)}
                className="inline-flex min-h-[44px] min-w-[32px] cursor-pointer items-center justify-center rounded-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span
                  className={`block h-1.5 rounded-pill transition-all duration-200 ease-[var(--ease-strata)] ${
                    isActive ? 'w-6 bg-fg' : 'w-1.5 bg-line hover:bg-muted'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
