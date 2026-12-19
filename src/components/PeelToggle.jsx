import { useRef } from 'react';

export default function PeelToggle({ hasSystemView, activeView, onSelect, idPrefix }) {
  const tabRefs = useRef([]);

  const tabs = hasSystemView
    ? [
        { id: 'product', label: 'Product' },
        { id: 'system', label: 'System' },
      ]
    : [{ id: 'product', label: 'Product' }];

  const handleKeyDown = (event, index) => {
    if (tabs.length <= 1) return;
    let nextIndex = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    onSelect(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Project view"
      data-cursor="peel"
      className="inline-flex items-center rounded-pill border border-line bg-layer p-1"
    >
      {tabs.map((tab, index) => {
        const isSelected = activeView === tab.id;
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
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill px-5 font-sans text-sm font-medium leading-none transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isSelected ? 'bg-fg text-layer' : 'text-muted hover:text-fg'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
