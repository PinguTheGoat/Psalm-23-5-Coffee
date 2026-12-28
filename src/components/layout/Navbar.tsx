import { FC, MouseEvent, useRef, useState } from 'react';
import { Menu as MenuIcon } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { NAV_LINKS, SITE } from '@/data/site';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { useAnchorScroll } from '@/lib/useAnchorScroll';
import { cn } from '@/lib/utils';

const Navbar: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const onAnchor = useAnchorScroll();

  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 64,
        end: 'max',
        onToggle: (self) => setIsScrolled(self.isActive || self.progress === 1),
      });
    },
    { scope: navRef },
  );

  const onSheetAnchor = (e: MouseEvent<HTMLAnchorElement>) => {
    setIsOpen(false);
    onAnchor(e);
  };

  return (
    <header ref={navRef}>
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-[60] -translate-y-20 focus:translate-y-0 rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary"
        className={cn(
          'fixed top-0 inset-x-0 z-50 text-sanctuary-foreground transition-colors duration-300',
          isScrolled ? 'bg-sanctuary' : 'bg-transparent',
        )}
      >
        <div className="container-cafe flex items-center justify-between h-16 lg:h-[4.5rem]">
          <a href="#home" onClick={onAnchor} className="flex items-center gap-3 min-h-11">
            <img src="/logo.webp" alt="" width={40} height={40} className="size-10" />
            <span className="font-heading font-medium text-xl tracking-[-0.02em]">{SITE.shortName}</span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={onAnchor}
                className="inline-flex items-center min-h-11 font-semibold hover:text-accent-bright transition-colors"
              >
                {link.name}
              </a>
            ))}
            <a href="#visit" onClick={onAnchor} className="btn-brass min-h-11 px-5">
              Visit us
            </a>
          </div>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="md:hidden inline-flex size-11 -mr-2 items-center justify-center"
                aria-label="Open navigation menu"
              >
                <MenuIcon className="size-6" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex flex-col gap-8 pt-14 bg-sanctuary text-sanctuary-foreground border-sanctuary-elevated"
            >
              <SheetHeader className="text-left">
                <SheetTitle className="sr-only">{SITE.shortName}</SheetTitle>
                <SheetDescription className="sr-only">
                  Main navigation links for {SITE.name}
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={onSheetAnchor}
                    className="font-heading font-medium text-3xl tracking-[-0.02em] py-3"
                  >
                    {link.name}
                  </a>
                ))}
                <a href="#visit" onClick={onSheetAnchor} className="btn-brass mt-8">
                  Visit us
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
