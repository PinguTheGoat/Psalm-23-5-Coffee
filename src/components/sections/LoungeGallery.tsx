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
      <div className="relative z-10 container-cafe w-full mb-10 lg:mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="eyebrow-label text-accent-bright">
              04 / The Lounge
            </span>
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
              className="snap-start w-[82vw] sm:w-[60vw] lg:w-[44vw] xl:w-[38vw] shrink-0 clay-card-dark p-4 flex flex-col gap-4"
            >
              <div className="relative h-[300px] sm:h-[360px] lg:h-[400px] rounded-[1.5rem] overflow-hidden outline outline-1 -outline-offset-1 outline-white/10">
                <img
                  src={frame.image}
                  alt={frame.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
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
