import { lazy, Suspense, useEffect, useState } from 'react';
import Layer from './components/Layer';
import Button from './components/Button';
import SkipLink from './components/SkipLink';
import SmoothScroll from './components/SmoothScroll';
import TopBar from './components/TopBar';
import DepthGauge from './components/DepthGauge';
import Hero from './components/Hero';
import ProjectSection from './components/ProjectSection';
import MoreWork from './components/MoreWork';
import HowIThink from './components/HowIThink';
import SkillsMap from './components/SkillsMap';
import { projects } from './data/portfolio';
import { useCurrentLayer } from './hooks/useCurrentLayer';
import { scrollToTarget } from './lib/scroll';

const StyleGuide = lazy(() => import('./components/StyleGuide'));

const skillgateProject = projects.find((project) => project.slug === 'skillgate');
const costtrackProject = projects.find((project) => project.slug === 'costtrack');

const LOWER_LAYERS = [
  {
    layer: 'core',
    id: 'contact',
    label: 'CORE · CONTACT',
    nextHref: '#top',
    className: 'relative z-20',
  },
];

function isStyleGuideHash() {
  return typeof window !== 'undefined' && window.location.hash === '#styleguide';
}

export default function App() {
  const [showStyleGuide, setShowStyleGuide] = useState(isStyleGuideHash);
  const currentLayer = useCurrentLayer('surface', !showStyleGuide);

  useEffect(() => {
    const handleHashChange = () => {
      setShowStyleGuide(isStyleGuideHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleAnchorClick = (event, target) => {
    event.preventDefault();
    scrollToTarget(target);
  };

  return (
    <SmoothScroll>
      <SkipLink href="#main-content" />
      {showStyleGuide ? (
        <Suspense fallback={null}>
          <StyleGuide />
        </Suspense>
      ) : (
        <>
          <TopBar currentLayer={currentLayer} />
          <DepthGauge currentLayer={currentLayer} />
          <main id="main-content" tabIndex={-1} className="outline-none">
            <Hero />
            {skillgateProject && (
              <ProjectSection
                project={skillgateProject}
                layer="proof"
                id="proof"
                sectionLabel="LAYER 01 · PROOF"
                className="relative z-20 rounded-t-[28px]"
              />
            )}
            {costtrackProject && (
              <ProjectSection
                project={costtrackProject}
                layer="system"
                id="system"
                sectionLabel="LAYER 02 · SYSTEM VIEW"
                className="relative z-20"
              />
            )}
            <Layer
              layer="system"
              className="relative z-20 !pt-0"
              containerClassName="flex flex-col gap-20"
            >
              <MoreWork />
              <HowIThink />
              <SkillsMap />
            </Layer>
            {LOWER_LAYERS.map(({ layer, id, label, nextHref, className }) => (
              <Layer
                key={layer}
                layer={layer}
                id={id}
                className={`flex min-h-[100svh] items-center ${className}`}
              >
                <div className="flex flex-col items-start gap-6">
                  <h2 className="type-mono text-fg">{label}</h2>
                  <Button
                    variant="primary"
                    href={nextHref}
                    onClick={(event) => handleAnchorClick(event, nextHref)}
                  >
                    Continue
                  </Button>
                </div>
              </Layer>
            ))}
          </main>
        </>
      )}
    </SmoothScroll>
  );
}
