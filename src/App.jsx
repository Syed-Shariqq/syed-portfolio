import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Layer from './components/Layer';
import SkipLink from './components/SkipLink';
import SmoothScroll from './components/SmoothScroll';
import TopBar from './components/TopBar';
import DepthGauge from './components/DepthGauge';
import Hero from './components/Hero';
import ProjectSection from './components/ProjectSection';
import MoreWork from './components/MoreWork';
import HowIThink from './components/HowIThink';
import SkillsMap from './components/SkillsMap';
import ContactSection from './components/ContactSection';
import CursorRing from './components/CursorRing';
import { links, projects } from './data/portfolio';
import { useCurrentLayer } from './hooks/useCurrentLayer';
import { hasPublishedWriteups } from './lib/content';
import { scrollToTarget } from './lib/scroll';

const StyleGuide = import.meta.env.DEV ? lazy(() => import('./components/StyleGuide')) : null;
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const ShortcutsHelp = lazy(() => import('./components/ShortcutsHelp'));
const HiddenTerminal = lazy(() => import('./components/HiddenTerminal'));

const skillgateProject = projects.find((project) => project.slug === 'skillgate');
const costtrackProject = projects.find((project) => project.slug === 'costtrack');
const showHowIThink = hasPublishedWriteups();

const SECRET_PHRASE = 'sudo hire syed';

function isStyleGuideHash() {
  return import.meta.env.DEV && typeof window !== 'undefined' && window.location.hash === '#styleguide';
}

function isEditableTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export default function App() {
  const [showStyleGuide, setShowStyleGuide] = useState(isStyleGuideHash);
  const [activeOverlay, setActiveOverlay] = useState(null); // null | 'palette' | 'help' | 'terminal'
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [emailToast, setEmailToast] = useState('');
  const currentLayer = useCurrentLayer('surface', !showStyleGuide);

  const copyEmailButtonRef = useRef(null);
  const loggedGreetingRef = useRef(false);
  const keyBufferRef = useRef('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (loggedGreetingRef.current) return;
    loggedGreetingRef.current = true;
    console.log('Looking under the hood? Press ? for shortcuts.');
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setShowStyleGuide(isStyleGuideHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const announceEmailCopied = useCallback(() => {
    setEmailToast(`Copied ${links.email} to clipboard.`);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setEmailToast('');
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  const closeOverlay = useCallback(() => {
    setActiveOverlay(null);
  }, []);

  const handleTerminalComplete = useCallback(() => {
    setActiveOverlay(null);
    window.requestAnimationFrame(() => {
      scrollToTarget('#contact', {
        onComplete: () => {
          copyEmailButtonRef.current?.focus({ preventScroll: true });
        },
      });
    });
  }, []);

  useEffect(() => {
    if (showStyleGuide) return undefined;

    const onKeyDown = (event) => {
      const key = event.key;

      // Ctrl/Cmd+K opens/toggles Command Palette
      if ((event.metaKey || event.ctrlKey) && !event.altKey && key.toLowerCase() === 'k') {
        event.preventDefault();
        setActiveOverlay((prev) => (prev === 'palette' ? null : 'palette'));
        return;
      }

      if (activeOverlay !== null || lightboxOpen) return;
      if (isEditableTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      // Track secret terminal sequence outside inputs
      if (key.length === 1) {
        const nextBuffer = (keyBufferRef.current + key.toLowerCase()).slice(-SECRET_PHRASE.length);
        keyBufferRef.current = nextBuffer;
        if (nextBuffer === SECRET_PHRASE) {
          keyBufferRef.current = '';
          event.preventDefault();
          setActiveOverlay('terminal');
          return;
        }
      }

      if (key === '?') {
        event.preventDefault();
        setActiveOverlay('help');
        return;
      }

      const lower = key.toLowerCase();
      if (lower === 'p') {
        event.preventDefault();
        scrollToTarget('#proof');
      } else if (lower === 's') {
        event.preventDefault();
        scrollToTarget('#system');
      } else if (lower === 'c') {
        event.preventDefault();
        scrollToTarget('#contact');
      } else if (lower === 'r') {
        event.preventDefault();
        window.open(links.resume, '_blank', 'noopener,noreferrer');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOverlay, lightboxOpen, showStyleGuide]);

  const overlayOpen = activeOverlay !== null || lightboxOpen;

  return (
    <SmoothScroll>
      {showStyleGuide && StyleGuide ? (
        <>
          <SkipLink href="#main-content" />
          <Suspense fallback={null}>
            <StyleGuide />
          </Suspense>
        </>
      ) : (
        <>
          <div inert={overlayOpen}>
            <SkipLink href="#main-content" />
            <TopBar currentLayer={currentLayer} />
            <DepthGauge currentLayer={currentLayer} />
            <main id="main-content" tabIndex={-1} className="outline-none">
              <Hero />
              {skillgateProject && (
                <ProjectSection
                  project={skillgateProject}
                  layer="proof"
                  id="proof"
                  sectionLabel="LAYER 01 · PROOF"
                  className="relative z-20 rounded-t-[28px]"
                  onLightboxChange={setLightboxOpen}
                />
              )}
              {costtrackProject && (
                <ProjectSection
                  project={costtrackProject}
                  layer="system"
                  id="system"
                  sectionLabel="LAYER 02 · SYSTEM VIEW"
                  className="relative z-20"
                  onLightboxChange={setLightboxOpen}
                />
              )}
              <Layer
                layer="system"
                className="relative z-20 !pt-0"
                containerClassName="flex flex-col gap-20"
              >
                <MoreWork />
                {showHowIThink && <HowIThink />}
                <SkillsMap />
              </Layer>
              <ContactSection
                copyEmailButtonRef={copyEmailButtonRef}
                onCopied={announceEmailCopied}
              />
            </main>
          </div>

          <CursorRing currentLayer={currentLayer} />

          <span role="status" aria-live="polite" className="sr-only">
            {emailToast}
          </span>

          {activeOverlay === 'palette' && (
            <Suspense fallback={null}>
              <CommandPalette onClose={closeOverlay} onEmailCopied={announceEmailCopied} />
            </Suspense>
          )}

          {activeOverlay === 'help' && (
            <Suspense fallback={null}>
              <ShortcutsHelp onClose={closeOverlay} />
            </Suspense>
          )}

          {activeOverlay === 'terminal' && (
            <Suspense fallback={null}>
              <HiddenTerminal onClose={closeOverlay} onComplete={handleTerminalComplete} />
            </Suspense>
          )}
        </>
      )}
    </SmoothScroll>
  );
}
