import { FC, useRef } from 'react';
import cafeStorefront from '@/assets/images/cafe-storefront.jpg';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

const values = [
  {
    number: '01',
    title: 'Quality Coffee',
    description:
      'Every cup is crafted with care, using ethically sourced beans roasted to perfection.',
  },
  {
    number: '02',
    title: 'Community',
    description:
      'A gathering place where neighbors become friends and everyone belongs.',
  },
  {
    number: '03',
    title: 'Hospitality',
    description:
      'Inspired by the warmth of Psalm 23:5, we serve with love and grace.',
  },
];

const About: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (headingRef.current) {
          SplitText.create(headingRef.current, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 100,
                opacity: 0,
                duration: 0.85,
                stagger: 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: headingRef.current,
                  start: 'top 82%',
                  once: true,
                },
              });
            },
          });
        }

        gsap.from('.about-reveal', {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-content',
            start: 'top 80%',
            once: true,
          },
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-padding bg-background text-foreground"
    >
      <div className="container-cafe">
        {/* Editorial Header */}
        <div className="flex flex-col gap-4 max-w-3xl mb-14 lg:mb-20">
          <span className="eyebrow-label text-secondary-foreground">
            01 / Our Story
          </span>
          <h2
            ref={headingRef}
            className="font-heading text-4xl sm:text-5xl lg:text-6xl text-foreground leading-[1.05] text-balance"
          >
            A Table Prepared for You
          </h2>
        </div>

        {/* Asymmetric 12-Col Grid: Left 5 cols leave breathing room for the 3D cup on desktop */}
        <div className="about-content grid lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          {/* Left Column: Storefront Photo Anchor */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="about-reveal clay-photo lg:mt-44">
              <img
                src={cafeStorefront}
                alt="Psalm 23:5 Coffee open-air garden storefront with hanging plants and menu easel"
                loading="lazy"
                decoding="async"
                className="w-full h-72 sm:h-80 object-cover"
              />
            </div>
            <p className="about-reveal text-xs uppercase tracking-[0.18em] text-muted-foreground pl-2">
              Calamba Garden Canopy · Open Daily
            </p>
          </div>

          {/* Right Column: Narrative & Sculpted Clay Value Cards */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="about-reveal clay-card p-7 sm:p-9 flex flex-col gap-5">
              <p className="text-lg sm:text-xl text-foreground/95 leading-relaxed text-start text-pretty">
                At Psalm 23:5 Coffee, we believe in the quiet power of gathering together.
                Inspired by the scripture that speaks of a table prepared with love and
                abundance, our café is a space where every visitor is welcomed like family.
              </p>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-start text-pretty">
                Nestled among trailing plants and warm Edison lights, our garden-style café
                invites you to slow down, savor your coffee, and connect with others.
                Whether you’re meeting friends, studying late, or finding a quiet moment,
                there’s always a seat at our table for you.
              </p>
            </div>

            {/* Puffy Clay Value Cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              {values.map((value) => (
                <div
                  key={value.number}
                  className="about-reveal clay-card p-6 flex flex-col gap-3"
                >
                  <span className="clay-well inline-flex size-10 items-center justify-center font-heading italic text-base font-bold text-primary">
                    {value.number}
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-foreground">
                    {value.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
