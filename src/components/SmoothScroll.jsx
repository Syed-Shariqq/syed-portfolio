import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLenisInstance } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis = null;
    let rafCallback = null;

    const destroyLenis = () => {
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
        rafCallback = null;
      }
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
        lenis = null;
      }
      setLenisInstance(null);
    };

    const initLenis = () => {
      if (mediaQuery.matches || lenis) return;

      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
      });

      setLenisInstance(lenis);
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    };

    const handlePreferenceChange = () => {
      if (mediaQuery.matches) {
        destroyLenis();
      } else {
        initLenis();
      }
    };

    initLenis();
    mediaQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      mediaQuery.removeEventListener('change', handlePreferenceChange);
      destroyLenis();
    };
  }, []);

  return children;
}
