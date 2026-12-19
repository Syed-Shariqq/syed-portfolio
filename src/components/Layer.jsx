import Container from './Container';

export default function Layer({ layer, id, children, className = '', containerClassName = '' }) {
  return (
    <section data-layer={layer} id={id} className={`bg-layer text-fg py-section ${className}`}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
