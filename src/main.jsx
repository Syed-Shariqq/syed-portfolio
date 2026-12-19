import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import 'lenis/dist/lenis.css';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary';
import ModeProvider from './components/ModeProvider';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary variant="root">
      <ModeProvider>
        <App />
      </ModeProvider>
    </ErrorBoundary>
  </StrictMode>
);
