import { createContext, useContext } from 'react';

export const ModeContext = createContext({
  mode: null,
  setMode: () => {},
});

export function useMode() {
  return useContext(ModeContext);
}
