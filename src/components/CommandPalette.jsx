import { useId, useMemo, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useMode } from '../context/ModeContext';
import { links } from '../data/portfolio';
import { copyToClipboard } from '../lib/clipboard';
import { hasPublishedWriteups } from '../lib/content';
import { scrollToTarget } from '../lib/scroll';

function fuzzyScore(query, target) {
  if (!query) return 1;
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);

  let qi = 0;
  let score = 0;
  let streak = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) {
      qi += 1;
      streak += 1;
      score += 5 + streak;
    } else {
      streak = 0;
    }
  }
  return qi === q.length ? score : -1;
}

export default function CommandPalette({ onClose, onEmailCopied }) {
  const { setMode } = useMode();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const listboxId = useId();

  useFocusTrap(dialogRef, onClose, inputRef);

  const actions = useMemo(() => {
    const go = (selector) => () => {
      onClose();
      window.requestAnimationFrame(() => scrollToTarget(selector));
    };
    const open = (url) => () => {
      onClose();
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    return [
      { id: 'proof', label: 'Go to Proof', shortcut: 'P', run: go('#proof') },
      { id: 'system', label: 'Go to System view', shortcut: 'S', run: go('#system') },
      { id: 'more-work', label: 'Go to More work', run: go('#more-work') },
      ...(hasPublishedWriteups()
        ? [{ id: 'how-i-think', label: 'Go to How I think', run: go('#how-i-think') }]
        : []),
      { id: 'skills', label: 'Go to Skills', run: go('#skills') },
      { id: 'contact', label: 'Go to Contact', shortcut: 'C', run: go('#contact') },
      { id: 'github', label: 'Open GitHub', run: open(links.github) },
      { id: 'linkedin', label: 'Open LinkedIn', run: open(links.linkedin) },
      { id: 'leetcode', label: 'Open LeetCode', run: open(links.leetcode) },
      { id: 'resume', label: 'Open Resume', shortcut: 'R', run: open(links.resume) },
      {
        id: 'copy-email',
        label: 'Copy email',
        run: async () => {
          const ok = await copyToClipboard(links.email);
          if (ok && onEmailCopied) onEmailCopied();
          onClose();
        },
      },
      {
        id: 'mode-intern',
        label: 'Switch to Intern mode',
        run: () => {
          setMode('intern');
          onClose();
        },
      },
      {
        id: 'mode-engineer',
        label: 'Switch to Engineer mode',
        run: () => {
          setMode('engineer');
          onClose();
        },
      },
      {
        id: 'mode-clear',
        label: 'Clear mode',
        run: () => {
          setMode(null);
          onClose();
        },
      },
    ];
  }, [onClose, onEmailCopied, setMode]);

  const filtered = useMemo(() => {
    const scored = actions
      .map((action) => ({ action, score: fuzzyScore(query, action.label) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score);
    return scored.map((item) => item.action);
  }, [actions, query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;
  const activeOptionId = filtered[safeIndex]
    ? `${listboxId}-opt-${filtered[safeIndex].id}`
    : undefined;

  const handleInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length > 0) setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (event.key === 'Enter' && filtered[safeIndex]) {
      event.preventDefault();
      filtered[safeIndex].run();
    }
  };

  return (
    <div
      data-layer="system"
      className="fixed inset-0 z-50 flex items-start justify-center bg-layer/75 px-4 pt-[14vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="flex w-full max-w-lg flex-col overflow-hidden rounded-card border border-line bg-layer text-fg"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-label="Search commands"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command..."
            className="min-h-[52px] w-full bg-transparent font-sans text-sm text-fg placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] shrink-0 cursor-pointer rounded-pill border border-line px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Esc
          </button>
        </div>

        <ul
          id={listboxId}
          role="listbox"
          aria-label="Available commands"
          className="max-h-[52vh] overflow-y-auto p-2"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center font-mono text-xs text-muted">
              No matching commands
            </li>
          ) : (
            filtered.map((action, index) => {
              const isSelected = index === safeIndex;
              return (
                <li
                  key={action.id}
                  id={`${listboxId}-opt-${action.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => action.run()}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-sm transition-colors duration-150 ${
                    isSelected ? 'bg-fg text-layer' : 'text-fg hover:bg-fg/10'
                  }`}
                >
                  <span>{action.label}</span>
                  {action.shortcut && (
                    <kbd
                      className={`rounded-[6px] border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        isSelected ? 'border-layer/40 text-layer' : 'border-line text-muted'
                      }`}
                    >
                      {action.shortcut}
                    </kbd>
                  )}
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
