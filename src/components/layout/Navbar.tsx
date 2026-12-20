import { FC, useState } from 'react';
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

const Navbar: FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-accent"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary"
        className="fixed top-0 inset-x-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50"
      >
        <div className="container-cafe">
          <div className="flex items-center justify-between h-20">
            <a
              href="#home"
              className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <img
                src="/logo.png"
                alt=""
                width={40}
                height={40}
                className="size-10 object-contain"
              />
              <span className="font-heading text-xl font-semibold text-primary">
                {SITE.shortName}
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-foreground/80 hover:text-primary transition-colors font-medium rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {link.name}
                </a>
              ))}
              <a href="#visit" className="btn-accent text-sm py-2.5 px-5">
                Visit Us
              </a>
            </div>

            {/* Mobile Navigation Sheet */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="md:hidden inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-secondary/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="Open navigation menu"
                >
                  <MenuIcon className="size-6" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col gap-6 pt-12">
                <SheetHeader className="text-left">
                  <SheetTitle className="font-heading text-xl text-primary">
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
                      onClick={() => setIsOpen(false)}
                      className="text-foreground/85 hover:text-primary transition-colors font-medium py-3 px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {link.name}
                    </a>
                  ))}
                  <a
                    href="#visit"
                    onClick={() => setIsOpen(false)}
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
