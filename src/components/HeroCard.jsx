export default function HeroCard({ card, className = '', scrollRef, parallaxRef, floatRef }) {
  return (
    <div ref={scrollRef} className={className} aria-hidden="true">
      <div ref={parallaxRef} className="h-full w-full will-change-transform">
        <div
          ref={floatRef}
          data-hero-card=""
          className="flex h-full w-full flex-col overflow-hidden rounded-card border border-line bg-layer shadow-sm will-change-transform"
        >
          <div className="flex h-5 shrink-0 items-center gap-1.5 border-b border-line px-2.5 md:h-6 md:px-3">
            <span className="h-1.5 w-1.5 rounded-full bg-line md:h-2 md:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-line md:h-2 md:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-line md:h-2 md:w-2" />
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src={card.src}
              alt=""
              width={card.w}
              height={card.h}
              decoding="async"
              fetchPriority="low"
              className="block h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
