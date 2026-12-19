export default function Container({ children, className = '' }) {
  return (
    <div className={`mx-auto w-full max-w-container px-gutter md:px-gutter-lg ${className}`}>
      {children}
    </div>
  );
}
