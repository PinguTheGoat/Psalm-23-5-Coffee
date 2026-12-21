import { FC, MouseEvent, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLenis } from 'lenis/react';
import heroCafe from '@/assets/images/hero-cafe.jpg';
import { HeroCupMobile } from '@/components/three/ScrollCupStage';
import { SITE } from '@/data/site';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

const Hero: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const primaryCtaRef = useRef<HTMLAnchorElement>(null);
  const secondaryCtaRef = useRef<HTMLAnchorElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Masked SplitText entrance on the main editorial headline
        if (titleRef.current) {
          SplitText.create(titleRef.current, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 105,
                opacity: 0,
                duration: 0.9,
                stagger: 0.12,
                ease: 'power4.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // Subtle stagger on supporting hero copy
        gsap.from('.hero-stagger', {
          y: 22,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          delay: 0.25,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // Background photo parallax on scroll
        if (bgRef.current) {
          gsap.to(bgRef.current, {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        // Subtle desktop magnetic pull on CTAs using quickTo
        const attachMagnet = (el: HTMLAnchorElement | null) => {
          if (!el || !window.matchMedia('(hover: hover)').matches) return undefined;
          const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
          const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

          const onMove = (e: globalThis.MouseEvent) => {
            const rect = el.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
            xTo(dx);
            yTo(dy);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          el.addEventListener('mousemove', onMove);
          el.addEventListener('mouseleave', onLeave);
          return () => {
            el.removeEventListener('mousemove', onMove);
            el.removeEventListener('mouseleave', onLeave);
          };
        };

        const cleanup1 = attachMagnet(primaryCtaRef.current);
        const cleanup2 = attachMagnet(secondaryCtaRef.current);

        return () => {
          cleanup1?.();
          cleanup2?.();
        };
      });
    },
    { scope: sectionRef },
  );

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#') || !lenis) return;
    e.preventDefault();
    lenis.scrollTo(href, { offset: -80, duration: 1.15 });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-dvh flex items-center bg-sanctuary text-sanctuary-foreground overflow-hidden"
    >
      {/* Parallax Café Backdrop */}
      <div
        ref={bgRef}
        className="absolute inset-0 bg-cover bg-center bg-no-repeat will-change-transform scale-[1.02]"
        style={{ backgroundImage: `url(${heroCafe})` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-sanctuary/95 via-sanctuary/80 to-sanctuary/45"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-sanctuary via-transparent to-sanctuary/60"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 container-cafe pt-28 pb-20 lg:py-28 w-full">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Editorial Column (7 cols — leaves open stage on right for 3D cup on desktop) */}
          <div className="lg:col-span-7 max-w-2xl">
            {/* Main Editorial Headline */}
            <h1
              ref={titleRef}
              className="font-heading text-5xl sm:text-7xl lg:text-[5.5rem] leading-[0.95] text-sanctuary-foreground mb-6 text-balance"
            >
              My Cup
              <span className="block italic font-normal text-accent-bright mt-1">
                Overflows
              </span>
            </h1>

            {/* Scripture + Tagline */}
            <p className="hero-stagger font-heading text-xl sm:text-2xl text-sanctuary-foreground/90 italic mb-3">
              {SITE.scriptureQuote} — Psalm 23:5
            </p>
            <p className="hero-stagger text-base sm:text-lg text-sanctuary-foreground/80 max-w-lg mb-9 leading-relaxed">
              An open-air garden sanctuary of warm Edison lights, trailing greenery, and
              lovingly crafted espresso—open daily until midnight.
            </p>

            {/* CTA Buttons */}
            <div className="hero-stagger flex flex-wrap gap-4">
              <a
                ref={primaryCtaRef}
                href="#menu"
                onClick={(e) => handleAnchorClick(e, '#menu')}
                className="btn-accent focus-visible:ring-accent-bright focus-visible:ring-offset-sanctuary"
              >
                Explore Menu
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <a
                ref={secondaryCtaRef}
                href="#about"
                onClick={(e) => handleAnchorClick(e, '#about')}
                className="btn-ghost-dark"
              >
                Read Our Story
              </a>
            </div>
          </div>

          {/* Right Column: Mobile/Tablet 3D Preview (Desktop uses fixed ScrollCupStage) */}
          <div className="lg:col-span-5">
            <HeroCupMobile />
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10">
        <a
          href="#about"
          onClick={(e) => handleAnchorClick(e, '#about')}
          aria-label="Scroll to Our Story"
          className="btn-ghost-dark size-12 p-0 rounded-full justify-center"
        >
          <ArrowDown className="size-5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};

export default Hero;
