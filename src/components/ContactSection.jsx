import { useEffect, useRef, useState } from 'react';
import Layer from './Layer';
import Button from './Button';
import ScrambleLabel from './ScrambleLabel';
import { links, profile } from '../data/portfolio';
import { copyToClipboard } from '../lib/clipboard';
import { scrollToTarget } from '../lib/scroll';

export default function ContactSection({ copyEmailButtonRef, onCopied }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(links.email);
    if (!ok) return;
    setCopied(true);
    if (onCopied) onCopied();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1600);
  };

  const handleBackToSurface = () => {
    scrollToTarget(0, {
      duration: 1.4,
      onComplete: () => {
        const heading = document.querySelector('#top h1');
        heading?.focus({ preventScroll: true });
      },
    });
  };

  return (
    <Layer
      layer="core"
      id="contact"
      className="relative z-20 flex min-h-[100svh] flex-col justify-between"
      containerClassName="flex flex-1 flex-col justify-between gap-16"
    >
      <div className="flex flex-col items-start gap-6">
        <p className="type-mono text-muted">
          <ScrambleLabel text="CORE · CONTACT" />
        </p>

        <h2 className="type-h2 font-display font-semibold text-fg">
          Let&apos;s build <em className="font-serif font-normal italic">something.</em>
        </h2>

        <p className="type-body text-muted">{profile.availability}</p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            ref={copyEmailButtonRef}
            variant="primary"
            onClick={handleCopyEmail}
            aria-live="polite"
            className="min-w-[132px] transition-[opacity,transform] duration-200 ease-[var(--ease-strata)] motion-reduce:transition-none"
          >
            <span
              className={
                copied
                  ? 'inline-block transition-transform duration-200 ease-[var(--ease-strata)] motion-reduce:transition-none'
                  : 'inline-block'
              }
            >
              {copied ? 'Copied' : 'Copy email'}
            </span>
          </Button>

          <Button variant="ghost" href={`mailto:${links.email}`}>
            Send an email
          </Button>

          <Button variant="ghost" href={links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </Button>

          <Button variant="ghost" href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </Button>

          <Button variant="ghost" href={links.leetcode} target="_blank" rel="noopener noreferrer">
            LeetCode
          </Button>

          <Button variant="ghost" href={links.resume} target="_blank" rel="noopener noreferrer">
            Resume
          </Button>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copied ? `Copied ${links.email} to clipboard.` : ''}
        </span>

        <div className="flex flex-col gap-1.5 pt-4 font-mono text-xs text-muted">
          <p>{profile.location}</p>
          <p>{profile.education}</p>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="font-mono text-xs text-muted">Built by hand with React, GSAP and Lenis.</p>
        <Button variant="ghost" onClick={handleBackToSurface}>
          Back to surface
        </Button>
      </footer>
    </Layer>
  );
}
