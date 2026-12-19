import { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import ErrorBoundary from './ErrorBoundary';
import Gallery from './Gallery';
import { createSystemView, systemViewLoaders } from './system-views/registry';
import { easeStrata } from '../lib/ease';

function SystemSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading system view"
      className="flex aspect-[16/10] min-h-[320px] w-full flex-col items-center justify-center gap-3 rounded-card border border-line bg-layer px-6"
    >
      <div className="h-3 w-36 rounded-pill bg-line/60" />
      <div className="h-4 w-52 rounded-pill bg-line/40" />
    </div>
  );
}

export default function PeelStage({
  activeView,
  slides,
  projectName,
  systemViewId,
  idPrefix,
  onLightboxChange,
}) {
  const productPanelRef = useRef(null);
  const systemPanelRef = useRef(null);
  const timelineRef = useRef(null);
  const prevViewRef = useRef(activeView);
  const [systemMounted, setSystemMounted] = useState(activeView === 'system');
  const [systemRetryKey, setSystemRetryKey] = useState(0);
  const [SystemComponent, setSystemComponent] = useState(() =>
    systemViewId ? createSystemView(systemViewId) : null
  );

  if (activeView === 'system' && !systemMounted) {
    setSystemMounted(true);
  }

  const hasSystemView = Boolean(systemViewId && systemViewLoaders[systemViewId]);
  const effectiveView = hasSystemView ? activeView : 'product';

  const handleRetrySystem = () => {
    if (!systemViewId) return;
    setSystemComponent(() => createSystemView(systemViewId));
    setSystemRetryKey((prev) => prev + 1);
  };

  useEffect(() => {
    const productEl = productPanelRef.current;
    const systemEl = systemPanelRef.current;

    // Initial positioning (no animation on mount)
    const setSettled = (view) => {
      const incoming = view === 'system' ? systemEl : productEl;
      const outgoing = view === 'system' ? productEl : systemEl;

      if (incoming) {
        gsap.set(incoming, {
          zIndex: 20,
          opacity: 1,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
      }
      if (outgoing) {
        gsap.set(outgoing, {
          zIndex: 10,
          opacity: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
      }
    };

    const prevView = prevViewRef.current;
    if (prevView === effectiveView) {
      timelineRef.current?.kill();
      setSettled(effectiveView);
      return undefined;
    }

    prevViewRef.current = effectiveView;
    timelineRef.current?.kill();

    const outgoingEl = prevView === 'system' ? systemEl : productEl;
    const incomingEl = effectiveView === 'system' ? systemEl : productEl;

    if (!incomingEl || !outgoingEl) {
      setSettled(effectiveView);
      return undefined;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      gsap.set(incomingEl, {
        zIndex: 20,
        opacity: 0,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
      });
      gsap.set(outgoingEl, {
        zIndex: 10,
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          setSettled(effectiveView);
        },
      });
      tl.to(outgoingEl, { opacity: 0, duration: 0.15, ease: 'none' }, 0);
      tl.to(incomingEl, { opacity: 1, duration: 0.15, ease: 'none' }, 0);
      timelineRef.current = tl;
    } else {
      // Outgoing sheet peels upward on top while incoming panel settles from 0.98 underneath
      gsap.set(outgoingEl, {
        zIndex: 20,
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
      });
      gsap.set(incomingEl, {
        zIndex: 10,
        opacity: 1,
        scale: 0.98,
        clipPath: 'inset(0% 0% 0% 0%)',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          setSettled(effectiveView);
        },
      });

      tl.to(
        outgoingEl,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.7,
          ease: easeStrata,
        },
        0
      );
      tl.to(
        incomingEl,
        {
          scale: 1,
          duration: 0.7,
          ease: easeStrata,
        },
        0
      );
      timelineRef.current = tl;
    }

    return () => {
      timelineRef.current?.kill();
    };
  }, [effectiveView]);

  const isProductActive = effectiveView === 'product';
  const isSystemActive = effectiveView === 'system';

  return (
    <div className="grid min-h-[320px] w-full overflow-hidden rounded-card">
      <div
        ref={productPanelRef}
        id={`${idPrefix}-panel-product`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-product`}
        aria-hidden={!isProductActive}
        inert={!isProductActive}
        className="col-start-1 row-start-1 min-h-[320px] w-full min-w-0 bg-layer"
      >
        <ErrorBoundary variant="view">
          <Gallery slides={slides} projectName={projectName} onLightboxChange={onLightboxChange} />
        </ErrorBoundary>
      </div>

      {hasSystemView && (
        <div
          ref={systemPanelRef}
          id={`${idPrefix}-panel-system`}
          role="tabpanel"
          aria-labelledby={`${idPrefix}-tab-system`}
          aria-hidden={!isSystemActive}
          inert={!isSystemActive}
          className="col-start-1 row-start-1 min-h-[320px] w-full min-w-0 bg-layer"
        >
          {systemMounted && SystemComponent ? (
            <ErrorBoundary key={systemRetryKey} variant="view" onRetry={handleRetrySystem}>
              <Suspense fallback={<SystemSkeleton />}>
                <SystemComponent />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <SystemSkeleton />
          )}
        </div>
      )}
    </div>
  );
}
