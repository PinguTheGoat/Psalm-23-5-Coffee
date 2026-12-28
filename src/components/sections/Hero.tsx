import { FC, useMemo, useRef } from 'react';
import { MapPin } from 'lucide-react';
import { BRANCHES, CONTACT, HOURS } from '@/data/site';
import { getCafeOpenStatus } from '@/lib/hours';
import { useAnchorScroll } from '@/lib/useAnchorScroll';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

const Hero: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const onAnchor = useAnchorScroll();
  const openStatus = useMemo(() => getCafeOpenStatus(), []);

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        SplitText.create(titleRef.current, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out' }),
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section id="home" ref={sectionRef} className="relative z-10 text-sanctuary-foreground">
      <div className="relative h-[86svh] min-h-[45rem] md:min-h-[38rem] max-h-[64rem]">
        {/* Where TravellingCup floats on phones and upright tablets */}
        <div
          data-cup-start
          className="absolute aspect-[5/7] -translate-x-1/2 left-1/2 bottom-[1%] h-[56%] md:left-[72.5%] md:bottom-[4%] md:h-[78%] md:portrait:h-[56%]"
          aria-hidden="true"
        />

        <div className="relative container-cafe h-full flex flex-col pt-[5.5rem] md:pt-0 md:justify-center md:portrait:pt-32 md:portrait:justify-start">
          <h1
            ref={titleRef}
            className="text-[3.5rem] sm:text-7xl lg:text-8xl leading-[0.98] max-w-[8ch]"
          >
            My cup overflows
          </h1>
          <p className="mt-5 max-w-[40ch] md:max-w-[34ch] text-base md:text-lg lg:text-xl leading-relaxed text-sanctuary-foreground/90">
            Iced coffee, matcha and pastries in an open-air garden café, open daily until midnight.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#menu" onClick={onAnchor} className="btn-brass">
              See the menu
            </a>
            <a href="#visit" onClick={onAnchor} className="btn-line">
              Visit us
            </a>
          </div>
        </div>
      </div>

      {/* Where to go, one glance below the drinks */}
      <div className="container-cafe pt-8 pb-16 lg:pb-20">
        <div className="grid gap-x-10 lg:gap-x-6 xl:gap-x-10 gap-y-8 md:grid-cols-3 lg:landscape:grid-cols-[1.15fr_1fr_1.15fr] lg:landscape:max-w-[56%]">
          {BRANCHES.map((branch) => (
            <div key={branch.id}>
              <h2 className="text-2xl">{branch.name.replace(' Branch', '')}</h2>
              <p className="mt-1.5 text-sanctuary-foreground/80 max-w-[34ch]">{branch.address}</p>
              <a
                href={branch.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link mt-1 whitespace-nowrap text-accent-bright"
              >
                <MapPin className="size-4 lg:max-xl:hidden" aria-hidden="true" />
                Directions to {branch.name.replace(' Branch', '')}
              </a>
            </div>
          ))}
          <div>
            <h2 className="text-2xl">
              {openStatus.label.replace(' · Until 12 AM', ' until midnight')}
            </h2>
            <p className="mt-1.5 text-sanctuary-foreground/80 text-balance">{HOURS[0]}</p>
            <a
              href={CONTACT.phoneHref}
              className="text-link mt-1 whitespace-nowrap text-accent-bright tabular-nums"
            >
              Call {CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
