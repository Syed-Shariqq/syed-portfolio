import { lazy, Suspense, useId, useRef, useState } from 'react';
import ErrorBoundary from '../ErrorBoundary';

const loadScraper = () => import('./SystemScraper');
const loadAuth = () => import('./SystemAuth');

const SUB_TABS = [
  { id: 'scraper', label: 'Scraper' },
  { id: 'auth', label: 'OTP + lockout' },
];

function SubViewSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading diagram"
      className="flex min-h-[300px] w-full items-center justify-center rounded-card border border-line bg-layer px-6"
    >
      <span className="type-mono text-muted">Loading diagram</span>
    </div>
  );
}

export default function ScraperView() {
  const [activeTab, setActiveTab] = useState('scraper');
  const [retryKey, setRetryKey] = useState(0);
  const [ScraperComp, setScraperComp] = useState(() => lazy(loadScraper));
  const [AuthComp, setAuthComp] = useState(() => lazy(loadAuth));
  const idPrefix = useId();
  const tabRefs = useRef([]);

  const handleRetry = () => {
    setScraperComp(() => lazy(loadScraper));
    setAuthComp(() => lazy(loadAuth));
    setRetryKey((prev) => prev + 1);
  };

  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % SUB_TABS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + SUB_TABS.length) % SUB_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = SUB_TABS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setActiveTab(SUB_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        role="tablist"
        aria-label="CostTrack system diagrams"
        className="inline-flex w-fit items-center rounded-pill border border-line bg-layer p-1"
      >
        {SUB_TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${idPrefix}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill px-4 font-mono text-[11px] uppercase tracking-[0.1em] leading-none transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected ? 'bg-fg text-layer' : 'text-muted hover:text-fg'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${idPrefix}-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-${activeTab}`}
        className="w-full"
      >
        <ErrorBoundary key={`${activeTab}-${retryKey}`} variant="view" onRetry={handleRetry}>
          <Suspense fallback={<SubViewSkeleton />}>
            {activeTab === 'scraper' ? <ScraperComp /> : <AuthComp />}
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}
