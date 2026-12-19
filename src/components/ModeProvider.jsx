import { useCallback, useMemo, useState } from 'react';
import { ModeContext } from '../context/ModeContext';

const STORAGE_KEY = 'portfolio:mode';
const VALID_MODES = new Set(['intern', 'engineer']);

function readStoredMode() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return VALID_MODES.has(raw) ? raw : null;
  } catch {
    return null;
  }
}

export default function ModeProvider({ children }) {
  const [mode, setModeState] = useState(readStoredMode);

  const setMode = useCallback((nextMode) => {
    const normalized = VALID_MODES.has(nextMode) ? nextMode : null;
    setModeState(normalized);
    try {
      if (normalized === null) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      }
    } catch {
      // Storage may be unavailable or blocked; keep in-memory state working.
    }
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}
