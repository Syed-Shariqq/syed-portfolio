import { useEffect, useState } from 'react';
import Button from './Button';
import ScrambleLabel from './ScrambleLabel';
import { scrollToTarget } from '../lib/scroll';

export default function TopBar({ currentLayer = 'surface' }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => {
      setScrolled(window.scrollY > 24);
    };
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  const handleAnchorClick = (event, target) => {
    event.preventDefault();
    scrollToTarget(target);
  };

  return (
    <header
      data-layer={currentLayer}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ease-[var(--ease-strata)] ${
        scrolled ? 'border-b border-line/70 bg-layer/85 backdrop-blur-md' : 'bg-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex w-full max-w-container items-center justify-between gap-4 px-gutter py-3 md:px-gutter-lg">
        <a
          href="#top"
          onClick={(event) => handleAnchorClick(event, '#top')}
          className="inline-flex min-h-[44px] items-center gap-2.5 font-display font-bold tracking-[-0.02em] text-fg transition-opacity duration-200 ease-[var(--ease-strata)] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          style={{ fontSize: 'clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)' }}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-fg font-display text-[11px] font-bold tracking-tight text-layer transition-colors duration-300 ease-[var(--ease-strata)]"
          >
            SS
          </span>
          <span>Syed Shariq</span>
        </a>

        <nav aria-label="Primary actions" className="flex items-center gap-2 md:gap-3">
          <Button
            variant="ghost"
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 md:px-5"
          >
            <ScrambleLabel text="Resume" />
          </Button>
          <Button
            variant="ghost"
            href="#contact"
            onClick={(event) => handleAnchorClick(event, '#contact')}
            className="px-4 md:px-5"
          >
            <ScrambleLabel text="Contact" />
          </Button>
        </nav>
      </div>
    </header>
  );
}
