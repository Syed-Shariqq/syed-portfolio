export default function HeroCard({
  card,
  className = '',
  style,
  rotate = 0,
  scrollRef,
  parallaxRef,
  floatRef,
}) {
  return (
    <div ref={scrollRef} className={className} style={style} aria-hidden="true">
      <div
        ref={parallaxRef}
        className="h-full w-full"
        style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
      >
        <div
          ref={floatRef}
          data-hero-card=""
          style={{ boxShadow: 'var(--card-shadow)' }}
          className="flex h-full w-full flex-col overflow-hidden rounded-card border border-card-edge bg-layer"
        >
          <div className="flex h-[20px] shrink-0 items-center gap-1 bg-card-chrome px-2.5 md:h-[22px]">
            <span className="h-1.5 w-1.5 rounded-full bg-card-chrome-dot" />
            <span className="h-1.5 w-1.5 rounded-full bg-card-chrome-dot" />
            <span className="h-1.5 w-1.5 rounded-full bg-card-chrome-dot" />
          </div>
          <div
            className="relative w-full overflow-hidden bg-layer"
            style={{ aspectRatio: `${card.w} / ${card.h}` }}
          >
            <img
              src={card.src}
              alt=""
              width={card.w}
              height={card.h}
              decoding="async"
              fetchPriority="low"
              className="block h-full w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
