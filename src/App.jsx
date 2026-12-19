import { lazy, Suspense, useEffect, useState } from 'react';
import Layer from './components/Layer';
import Button from './components/Button';
import SkipLink from './components/SkipLink';
import SmoothScroll from './components/SmoothScroll';

const StyleGuide = lazy(() => import('./components/StyleGuide'));

const SHELL_LAYERS = [
  { layer: 'surface', id: 'top', label: 'SURFACE', nextHref: '#proof' },
  { layer: 'proof', id: 'proof', label: 'LAYER 01 · PROOF', nextHref: '#system' },
  { layer: 'system', id: 'system', label: 'LAYER 02 · SYSTEM VIEW', nextHref: '#contact' },
  { layer: 'core', id: 'contact', label: 'CORE · CONTACT', nextHref: '#top' },
];

function isStyleGuideHash() {
  return typeof window !== 'undefined' && window.location.hash === '#styleguide';
}

export default function App() {
  const [showStyleGuide, setShowStyleGuide] = useState(isStyleGuideHash);

  useEffect(() => {
    const handleHashChange = () => {
      setShowStyleGuide(isStyleGuideHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <SmoothScroll>
      <SkipLink href="#main-content" />
      {showStyleGuide ? (
        <Suspense fallback={null}>
          <StyleGuide />
        </Suspense>
      ) : (
        <main id="main-content" tabIndex={-1} className="outline-none">
          {SHELL_LAYERS.map(({ layer, id, label, nextHref }, index) => (
            <Layer key={layer} layer={layer} id={id} className="flex min-h-[100svh] items-center">
              <div className="flex flex-col items-start gap-6">
                {index === 0 ? (
                  <h1 className="type-mono text-fg">{label}</h1>
                ) : (
                  <h2 className="type-mono text-fg">{label}</h2>
                )}
                <Button variant="primary" href={nextHref}>
                  Continue
                </Button>
              </div>
            </Layer>
          ))}
        </main>
      )}
    </SmoothScroll>
  );
}
