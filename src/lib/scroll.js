let activeLenis = null;

export function setLenisInstance(instance) {
  activeLenis = instance;
}

export function getLenisInstance() {
  return activeLenis;
}

export function scrollToTarget(target) {
  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (target === '#top' || target === 0) {
    if (activeLenis && !prefersReduced) {
      activeLenis.scrollTo(0, { duration: 0.9 });
      return;
    }
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    return;
  }

  const element = typeof target === 'string' ? document.querySelector(target) : target;
  if (!element) return;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(element, { duration: 1.0 });
    return;
  }

  element.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
}
