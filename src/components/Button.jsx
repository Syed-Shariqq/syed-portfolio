const BASE_CLASSES =
  'inline-flex min-h-[44px] items-center justify-center rounded-pill px-6 py-2.5 font-sans text-sm font-medium leading-none transition-opacity duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer';

const VARIANT_CLASSES = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  ghost: 'border border-line bg-transparent text-fg hover:border-fg',
};

export default function Button({
  variant = 'primary',
  href,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${className}`;

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
