import { FC, MouseEvent } from 'react';
import { Heart, Instagram, Facebook } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { FOOTER_LINKS, SITE, SOCIALS } from '@/data/site';

const socialIconMap = {
  Instagram,
  Facebook,
} as const;

const Footer: FC = () => {
  const currentYear = new Date().getFullYear();
  const lenis = useLenis();

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#') || !lenis) return;
    e.preventDefault();
    lenis.scrollTo(href, { offset: -80, duration: 1.1 });
  };

  return (
    <footer className="relative bg-sanctuary text-sanctuary-foreground rounded-t-[2rem] border-t border-accent-bright/20 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,hsl(39_82%_72%_/_0.12),transparent_52%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none editorial-grain" aria-hidden="true" />
      <div className="hairline-gold absolute top-0 inset-x-0" aria-hidden="true" />

      <div className="relative z-10 container-cafe py-20">
        <div className="grid md:grid-cols-12 gap-12 items-start">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5 mb-5">
              <img
                src="/logo.png"
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-full bg-sanctuary-elevated p-1 object-contain ring-1 ring-accent-bright/45"
              />
              <span className="font-heading text-3xl font-semibold tracking-tight">
                {SITE.name}
              </span>
            </div>
            <p className="text-sanctuary-foreground/80 leading-relaxed max-w-sm mb-4">
              {SITE.tagline}
              <br />
              {SITE.description}
            </p>
            <p className="font-heading italic text-lg text-accent-bright">
              {SITE.scriptureQuote} — Psalm 23:5
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h2 className="eyebrow-label text-accent-bright mb-5">
              Explore
            </h2>
            <nav aria-label="Footer quick links" className="flex flex-col gap-2.5">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="text-sanctuary-foreground/80 hover:text-accent-bright transition-colors w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright focus-visible:ring-offset-2 focus-visible:ring-offset-sanctuary"
                >
                  {link.name}
                </a>
              ))}
            </nav>
          </div>

          {/* Social */}
          <div className="md:col-span-4">
            <h2 className="eyebrow-label text-accent-bright mb-5">
              Connect With Us
            </h2>
            <div className="flex gap-3 mb-5">
              {SOCIALS.map((social) => {
                const Icon = socialIconMap[social.name];
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost-dark size-11 p-0 rounded-full justify-center"
                    aria-label={`${social.name} (${social.handle})`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
            <div className="flex flex-col gap-1 text-sanctuary-foreground/80 text-sm">
              {SOCIALS.map((social) => (
                <span key={social.name}>
                  {social.name}: {social.handle}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-accent-bright/15 mt-14 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sanctuary-foreground/80 text-sm">
            © {currentYear} {SITE.name}. All rights reserved.
          </p>
          <p className="text-sanctuary-foreground/80 text-sm flex items-center gap-1.5">
            Made with{' '}
            <Heart className="size-4 text-accent-bright fill-accent-bright" aria-hidden="true" />
            <span className="sr-only">love</span> in the Philippines
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
