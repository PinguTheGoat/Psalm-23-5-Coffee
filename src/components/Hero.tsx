import { FC } from 'react';
import { ArrowDown } from 'lucide-react';
import heroCafe from '@/assets/hero-cafe.jpg';

const Hero: FC = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroCafe})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/60 via-primary/40 to-primary/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-cafe text-center pt-20">
        <div className="max-w-3xl mx-auto">
          {/* Decorative element */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-px bg-accent" />
            <span className="text-accent font-medium tracking-widest uppercase text-sm">
              Welcome to
            </span>
            <div className="w-12 h-px bg-accent" />
          </div>

          {/* Main heading */}
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-primary-foreground mb-6 leading-tight">
            Psalm 23:5
            <span className="block text-3xl md:text-4xl lg:text-5xl font-normal italic mt-2 text-secondary">
              Coffee
            </span>
          </h1>

          {/* Quote */}
          <p className="font-heading text-xl md:text-2xl text-primary-foreground/90 italic mb-4">
            "You prepare a table before me"
          </p>

          {/* Tagline */}
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 font-light">
            Coffee. Community. Comfort.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#menu" className="btn-accent">
              View Menu
            </a>
            <a 
              href="#about" 
              className="btn-primary bg-primary-foreground/20 backdrop-blur-sm border border-primary-foreground/30 hover:bg-primary-foreground/30"
            >
              Our Story
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <a href="#about" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
          <ArrowDown className="w-6 h-6" />
        </a>
      </div>
    </section>
  );
};

export default Hero;
