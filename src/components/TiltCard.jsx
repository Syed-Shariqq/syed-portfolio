import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function TiltCard({ children, className = '', as = 'article' }) {
  const cardRef = useRef(null);
  const Tag = as;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;

    const query = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!query.matches) return undefined;

    const rotXTo = gsap.quickTo(el, 'rotationX', { duration: 0.35, ease: 'power3.out' });
    const rotYTo = gsap.quickTo(el, 'rotationY', { duration: 0.35, ease: 'power3.out' });

    const onPointerMove = (event) => {
      if (document.hidden) return;
      const rect = el.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      rotYTo(nx * 4);
      rotXTo(-ny * 4);
    };

    const onPointerLeave = () => {
      rotXTo(0);
      rotYTo(0);
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <Tag
      ref={cardRef}
      style={{ transformPerspective: 900 }}
      className={`rounded-card border border-line bg-layer p-5 transition-transform duration-200 ease-[var(--ease-strata)] hover:-translate-y-1 focus-within:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none md:p-6 ${className}`}
    >
      {children}
    </Tag>
  );
}
