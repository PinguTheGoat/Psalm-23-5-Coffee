import { FC } from 'react';
import { Heart, Instagram, Facebook } from 'lucide-react';
import { FOOTER_LINKS, SITE, SOCIALS } from '@/data/site';

const socialIconMap = {
  Instagram,
  Facebook,
} as const;

const Footer: FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-cafe py-16">
        <div className="grid md:grid-cols-3 gap-12 items-start">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/logo.png"
                alt=""
                width={36}
                height={36}
                className="size-9 rounded-full bg-primary-foreground/10 p-1 object-contain"
              />
              <span className="font-heading text-2xl font-semibold">
                {SITE.name}
              </span>
            </div>
            <p className="text-primary-foreground/85 leading-relaxed">
              {SITE.tagline}
              <br />
              {SITE.description}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="font-heading text-lg font-semibold mb-4">
              Quick Links
            </h2>
            <nav aria-label="Footer quick links" className="flex flex-col gap-2">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-primary-foreground/80 hover:text-primary-foreground transition-colors w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  {link.name}
                </a>
              ))}
            </nav>
          </div>

          {/* Social */}
          <div>
            <h2 className="font-heading text-lg font-semibold mb-4">
              Connect With Us
            </h2>
            <div className="flex gap-4 mb-4">
              {SOCIALS.map((social) => {
                const Icon = socialIconMap[social.name];
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="size-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                    aria-label={`${social.name} (${social.handle})`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
            <div className="flex flex-col gap-1 text-primary-foreground/80 text-sm">
              {SOCIALS.map((social) => (
                <span key={social.name}>
                  {social.name}: {social.handle}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-foreground/80 text-sm">
            © {currentYear} {SITE.name}. All rights reserved.
          </p>
          <p className="text-primary-foreground/80 text-sm flex items-center gap-1.5">
            Made with{' '}
            <Heart className="size-4 text-accent fill-accent" aria-hidden="true" />
            <span className="sr-only">love</span> in the Philippines
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
