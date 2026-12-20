import { FC } from 'react';
import { ArrowDown } from 'lucide-react';
import heroCafe from '@/assets/images/hero-cafe.jpg';
import { SITE } from '@/data/site';

const Hero: FC = () => {
  return (
    <section
      id="home"
      className="relative min-h-dvh flex items-center justify-center overflow-hidden"
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroCafe})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/50 to-primary/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-cafe text-center pt-20 pb-16">
        <div className="max-w-3xl mx-auto">
          {/* Decorative eyebrow */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-px bg-accent" aria-hidden="true" />
            <span className="text-accent font-medium tracking-widest uppercase text-sm">
              Welcome to
            </span>
            <div className="w-12 h-px bg-accent" aria-hidden="true" />
          </div>

          {/* Main heading */}
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-primary-foreground mb-6 leading-tight text-balance">
            {SITE.shortName}
            <span className="block text-3xl md:text-4xl lg:text-5xl font-normal italic mt-2 text-secondary">
              Coffee
            </span>
          </h1>

          {/* Quote */}
          <p className="font-heading text-xl md:text-2xl text-primary-foreground/95 italic mb-4">
            {SITE.scriptureQuote}
          </p>

          {/* Tagline */}
          <p className="text-lg md:text-xl text-primary-foreground/90 mb-10 font-normal">
            {SITE.tagline}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="#menu"
              className="btn-accent focus-visible:ring-primary-foreground focus-visible:ring-offset-primary"
            >
              View Menu
            </a>
            <a
              href="#about"
              className="btn-primary bg-primary-foreground/20 backdrop-blur-sm border border-primary-foreground/30 hover:bg-primary-foreground/30 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary"
            >
              Read Our Story
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <a
          href="#about"
          aria-label="Scroll to Our Story"
          className="inline-flex size-11 items-center justify-center rounded-full text-primary-foreground/80 hover:text-primary-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          <ArrowDown className="size-6" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};

export default Hero;
