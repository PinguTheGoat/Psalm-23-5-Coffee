import { FC, useRef } from 'react';
import { GALLERY_FRAMES } from '@/data/menu';
import { gsap, useGSAP } from '@/lib/gsap';

const LoungeGallery: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current;
        if (!track) return;

        const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);

        gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            pin: true,
            scrub: true,
            start: 'top top',
            end: () => `+=${getScrollAmount()}`,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="lounge"
      ref={sectionRef}
      className="relative bg-sanctuary text-sanctuary-foreground py-24 lg:pt-24 lg:pb-12 lg:min-h-dvh flex flex-col justify-center overflow-hidden"
    >
      {/* Warm Edison Ambient Glow & Grain */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_24%_22%,hsl(39_82%_72%_/_0.14),transparent_48%),radial-gradient(circle_at_80%_78%,hsl(38_66%_58%_/_0.10),transparent_45%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none editorial-grain" aria-hidden="true" />
      <div className="hairline-gold absolute top-0 inset-x-0" aria-hidden="true" />

      <div className="relative z-10 container-cafe w-full mb-10 lg:mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-accent-bright/65" aria-hidden="true" />
              <span className="eyebrow-label text-accent-bright">
                04 / The Lounge
              </span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-balance">
              Inside Psalm 23:5
            </h2>
          </div>
          <p className="text-sm text-sanctuary-foreground/75 max-w-sm">
            Real moments from our Calamba & Lipa spaces—warm lights, greenery, and cups
            shared until midnight.
          </p>
        </div>
      </div>

      {/* Horizontal Track on Desktop, Scroll-Snap Strip on Mobile */}
      <div className="relative z-10 w-full overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none">
        <div
          ref={trackRef}
          className="flex gap-6 lg:gap-8 px-6 lg:px-10 w-max will-change-transform"
        >
          {GALLERY_FRAMES.map((frame) => (
            <figure
              key={frame.id}
              className="group snap-start w-[82vw] sm:w-[60vw] lg:w-[44vw] xl:w-[38vw] shrink-0 clay-card-dark card-hover-dark p-3.5 sm:p-4 flex flex-col gap-4"
            >
              <div className="relative h-[300px] sm:h-[360px] lg:h-[400px] rounded-[1.15rem] overflow-hidden border border-accent-bright/15">
                <img
                  src={frame.image}
                  alt={frame.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 pointer-events-none bg-gradient-to-t from-sanctuary/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 px-2 pb-1">
                <div>
                  <span className="font-heading italic text-lg text-accent-bright mr-2.5">
                    {frame.number}
                  </span>
                  <span className="font-heading text-2xl font-semibold text-sanctuary-foreground">
                    {frame.title}
                  </span>
                  <p className="text-sm text-sanctuary-foreground/80 mt-1 max-w-md">
                    {frame.caption}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LoungeGallery;
