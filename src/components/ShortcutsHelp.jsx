import { useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

const SHORTCUTS = [
  { keys: 'Ctrl / Cmd + K', label: 'Open command palette' },
  { keys: 'P', label: 'Go to Proof' },
  { keys: 'S', label: 'Go to System view' },
  { keys: 'C', label: 'Go to Contact' },
  { keys: 'R', label: 'Open Resume' },
  { keys: '?', label: 'Show keyboard shortcuts' },
  { keys: 'Esc', label: 'Close dialog or clear highlight' },
];

export default function ShortcutsHelp({ onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useFocusTrap(dialogRef, onClose, closeRef);

  return (
    <div
      data-layer="system"
      className="fixed inset-0 z-50 flex items-center justify-center bg-layer/75 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className="flex w-full max-w-md flex-col gap-5 rounded-card border border-line bg-layer p-6 text-fg"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
            Keyboard shortcuts
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] cursor-pointer rounded-pill border border-line px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Esc
          </button>
        </div>

        <ul className="flex flex-col gap-3">
          {SHORTCUTS.map((item) => (
            <li key={item.keys} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted">{item.label}</span>
              <kbd className="shrink-0 rounded-[6px] border border-line px-2 py-1 font-mono text-[10px] text-fg">
                {item.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
