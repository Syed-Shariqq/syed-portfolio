let activeLenis = null;

export function setLenisInstance(instance) {
  activeLenis = instance;
}

export function getLenisInstance() {
  return activeLenis;
}

export function scrollToTarget(target, { duration, onComplete } = {}) {
  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const done = () => {
    if (typeof onComplete === 'function') onComplete();
  };

  if (target === '#top' || target === 0) {
    if (activeLenis && !prefersReduced) {
      activeLenis.scrollTo(0, { duration: duration ?? 0.9, onComplete: done });
      return;
    }
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    window.setTimeout(done, prefersReduced ? 0 : 450);
    return;
  }

  const element = typeof target === 'string' ? document.querySelector(target) : target;
  if (!element) {
    done();
    return;
  }

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(element, { duration: duration ?? 1.0, onComplete: done });
    return;
  }

  element.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  window.setTimeout(done, prefersReduced ? 0 : 450);
}
