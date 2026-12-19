import { useId, useRef } from 'react';
import { useMode } from '../context/ModeContext';

const OPTIONS = [
  { value: 'intern', label: 'An intern' },
  { value: 'engineer', label: 'An engineer' },
];

export default function AudienceSelector() {
  const { mode, setMode } = useMode();
  const labelId = useId();
  const buttonRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    const { key } = event;
    let nextIndex = null;

    if (key === 'ArrowRight' || key === 'ArrowDown') {
      nextIndex = (index + 1) % OPTIONS.length;
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      nextIndex = (index - 1 + OPTIONS.length) % OPTIONS.length;
    } else if (key === 'Home') {
      nextIndex = 0;
    } else if (key === 'End') {
      nextIndex = OPTIONS.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setMode(OPTIONS[nextIndex].value);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="flex flex-col items-start gap-2.5">
      <p id={labelId} className="type-mono text-muted">
        I&apos;m hiring for
      </p>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="inline-flex items-center rounded-pill border border-line bg-layer/70 p-1 backdrop-blur-xs"
      >
        {OPTIONS.map((option, index) => {
          const isSelected = mode === option.value;
          const tabIndex = mode === null ? (index === 0 ? 0 : -1) : isSelected ? 0 : -1;

          return (
            <button
              key={option.value}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={tabIndex}
              onClick={() => setMode(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-pill px-4 font-sans text-sm font-medium leading-none transition-colors duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-5 ${
                isSelected ? 'bg-fg text-layer' : 'text-muted hover:text-fg'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
