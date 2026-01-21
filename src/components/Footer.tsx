import { FC } from 'react';
import { Coffee, Heart, Instagram, Facebook } from 'lucide-react';

const Footer: FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-cafe py-16">
        <div className="grid md:grid-cols-3 gap-12 items-start">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Coffee className="w-8 h-8" />
              <span className="font-heading text-2xl font-semibold">
                Psalm 23:5 Coffee
              </span>
            </div>
            <p className="text-primary-foreground/80 leading-relaxed">
              Coffee. Community. Comfort.
              <br />
              A place where every cup overflows with warmth.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-semibold mb-4">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-2">
              <a href="#home" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                Home
              </a>
              <a href="#about" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                About
              </a>
              <a href="#menu" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                Menu
              </a>
              <a href="#visit" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                Visit Us
              </a>
            </nav>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-heading text-lg font-semibold mb-4">
              Connect With Us
            </h4>
            <div className="flex gap-4 mb-4">
              <a 
                href="https://www.instagram.com/psalm.23_5/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.facebook.com/psalm23.5coffee" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 flex items-center justify-center transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
            <p className="text-primary-foreground/60 text-sm">
              @psalm23.5coffee
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-foreground/60 text-sm">
            © {currentYear} Psalm 23:5 Coffee. All rights reserved.
          </p>
          <p className="text-primary-foreground/60 text-sm flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-accent fill-accent" /> in the Philippines
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
