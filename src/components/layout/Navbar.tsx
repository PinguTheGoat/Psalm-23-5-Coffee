import { FC, MouseEvent, useRef, useState } from 'react';
import { Menu as MenuIcon } from 'lucide-react';
import { useLenis } from 'lenis/react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { NAV_LINKS, SITE } from '@/data/site';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const Navbar: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 64,
        onToggle: (self) => setIsScrolled(self.isActive),
      });

      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }
    },
    { scope: navRef },
  );

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    setIsOpen(false);
    if (lenis) {
      e.preventDefault();
      lenis.scrollTo(href, { offset: -80, duration: 1.1 });
    }
  };

  return (
    <header ref={navRef}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-accent"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary"
        className="fixed top-3 inset-x-0 z-50 px-4 sm:px-6"
      >
        <div
          className={cn(
            'relative container-cafe rounded-full transition-[background-color,border-color,box-shadow] duration-300 overflow-hidden',
            isScrolled
              ? 'clay-card bg-card/95'
              : 'clay-card-dark bg-sanctuary-elevated/95',
          )}
        >
          {/* Top Accent Scroll Progress Hairline */}
          <div
            ref={progressRef}
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-[3px] origin-left scale-x-0 bg-accent-bright"
          />

          <div className="flex items-center justify-between h-16 sm:h-[4.25rem]">
            <a
              href="#home"
              onClick={(e) => handleAnchorClick(e, '#home')}
              className="flex items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <img
                src="/logo.png"
                alt=""
                width={38}
                height={38}
                className="size-9 rounded-full object-contain ring-2 ring-accent/50"
              />
              <span
                className={cn(
                  'font-heading text-xl font-semibold tracking-tight transition-colors duration-300',
                  isScrolled ? 'text-primary' : 'text-sanctuary-foreground',
                )}
              >
                {SITE.shortName}
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-7">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className={cn(
                    'text-sm font-semibold tracking-wide transition-colors rounded-full px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    isScrolled
                      ? 'text-foreground/85 hover:text-primary'
                      : 'text-sanctuary-foreground/90 hover:text-accent-bright',
                  )}
                >
                  {link.name}
                </a>
              ))}
              <a
                href="#visit"
                onClick={(e) => handleAnchorClick(e, '#visit')}
                className="btn-accent text-xs uppercase tracking-[0.14em] py-2.5 px-5"
              >
                Visit Us
              </a>
            </div>

            {/* Mobile Navigation Sheet */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'md:hidden inline-flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isScrolled
                      ? 'text-foreground hover:bg-secondary/40'
                      : 'text-sanctuary-foreground hover:bg-white/10',
                  )}
                  aria-label="Open navigation menu"
                >
                  <MenuIcon className="size-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col gap-6 pt-12">
                <SheetHeader className="text-left">
                  <SheetTitle className="font-heading text-2xl text-primary">
                    {SITE.shortName}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Main navigation links for {SITE.name}
                  </SheetDescription>
                </SheetHeader>
                <nav aria-label="Mobile" className="flex flex-col gap-2">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => handleAnchorClick(e, link.href)}
                      className="text-foreground/85 hover:text-primary transition-colors font-semibold py-3 px-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {link.name}
                    </a>
                  ))}
                  <a
                    href="#visit"
                    onClick={(e) => handleAnchorClick(e, '#visit')}
                    className="btn-accent text-sm py-3 px-5 text-center mt-4"
                  >
                    Visit Us
                  </a>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
