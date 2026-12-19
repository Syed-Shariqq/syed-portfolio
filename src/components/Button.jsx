import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const BASE_CLASSES =
  'inline-flex min-h-[44px] items-center justify-center rounded-pill px-6 py-2.5 font-sans text-sm font-medium leading-none transition-opacity duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer';

const VARIANT_CLASSES = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  ghost: 'border border-line bg-transparent text-fg hover:border-fg',
};

const MAGNET_RADIUS = 80;
const MAGNET_MAX = 8;

export default function Button({
  variant = 'primary',
  href,
  type = 'button',
  magnetic,
  className = '',
  children,
  ref,
  ...props
}) {
  const internalRef = useRef(null);
  const enableMagnetic = magnetic ?? variant === 'primary';

  const setRef = (node) => {
    internalRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    const el = internalRef.current;
    if (!enableMagnetic || !el) return undefined;

    const mq = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!mq.matches) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onPointerMove = (event) => {
      if (document.hidden) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      const edgeX = Math.max(0, Math.abs(dx) - rect.width / 2);
      const edgeY = Math.max(0, Math.abs(dy) - rect.height / 2);
      const edgeDist = Math.hypot(edgeX, edgeY);

      if (edgeDist <= MAGNET_RADIUS) {
        const strength = 1 - edgeDist / MAGNET_RADIUS;
        const maxDx = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dx * 0.25 * strength));
        const maxDy = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, dy * 0.25 * strength));
        xTo(maxDx);
        yTo(maxDy);
      } else {
        xTo(0);
        yTo(0);
      }
    };

    const onWindowLeave = () => {
      xTo(0);
      yTo(0);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onWindowLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onWindowLeave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [enableMagnetic]);

  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${className}`;

  if (href) {
    return (
      <a ref={setRef} href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button ref={setRef} type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
