import { useEffect, useState } from 'react';

const LAYER_ORDER = ['surface', 'proof', 'system', 'core'];

export function useCurrentLayer(defaultLayer = 'surface', enabled = true) {
  const [currentLayer, setCurrentLayer] = useState(defaultLayer);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const sections = Array.from(document.querySelectorAll('main section[data-layer]'));
    if (sections.length === 0) return undefined;

    const intersecting = new Set();

    const pickActiveLayer = () => {
      if (intersecting.size === 0) {
        const probeY = window.innerHeight * 0.4;
        let fallback = defaultLayer;
        for (const section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= probeY) {
            fallback = section.getAttribute('data-layer') || fallback;
          }
        }
        setCurrentLayer(fallback);
        return;
      }

      let winner = defaultLayer;
      let winnerRank = -1;
      for (const el of intersecting) {
        const name = el.getAttribute('data-layer');
        const rank = LAYER_ORDER.indexOf(name);
        if (rank >= winnerRank) {
          winnerRank = rank;
          winner = name;
        }
      }
      setCurrentLayer(winner);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersecting.add(entry.target);
          } else {
            intersecting.delete(entry.target);
          }
        }
        pickActiveLayer();
      },
      {
        rootMargin: '-38% 0px -56% 0px',
        threshold: 0,
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    pickActiveLayer();

    return () => {
      observer.disconnect();
    };
  }, [defaultLayer, enabled]);

  return currentLayer;
}
