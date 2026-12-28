import { FC } from 'react';
import { FOOTER_LINKS, SITE } from '@/data/site';
import { useAnchorScroll } from '@/lib/useAnchorScroll';

const Footer: FC = () => {
  const onAnchor = useAnchorScroll();

  return (
    <footer className="bg-sanctuary text-sanctuary-foreground">
      <div className="container-cafe pt-20 pb-10">
        <div className="flex flex-col lg:flex-row justify-between gap-12">
          <div className="flex items-center gap-5">
            <img src="/logo.webp" alt="" width={88} height={88} className="size-20 lg:size-[5.5rem]" />
            <div>
              <p className="font-heading font-medium text-3xl tracking-[-0.025em]">{SITE.name}</p>
              <p className="mt-1 text-sanctuary-foreground/80">{SITE.tagline}</p>
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-1 items-center">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={onAnchor}
                className="inline-flex items-center min-h-11 text-sanctuary-foreground/85 hover:text-accent-bright transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-14 text-sm text-sanctuary-foreground/70">
          © {new Date().getFullYear()} {SITE.name}. Made with love in the Philippines.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
