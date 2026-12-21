import { FC, useRef } from 'react';
import { SITE } from '@/data/site';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

const Community: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (quoteRef.current) {
          SplitText.create(quoteRef.current, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 100,
                opacity: 0,
                duration: 0.9,
                stagger: 0.12,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: quoteRef.current,
                  start: 'top 80%',
                  once: true,
                },
              });
            },
          });
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="community"
      ref={sectionRef}
      className="section-padding bg-background text-foreground"
    >
      <div className="container-cafe">
        <div className="max-w-4xl mx-auto text-center">
          <span className="eyebrow-label text-secondary-foreground">
            05 / Sanctuary
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-foreground mt-3 mb-12 text-balance">
            A Place of Rest
          </h2>

          {/* Sculpted Clay Scripture Panel */}
          <div className="clay-card py-12 sm:py-16 px-6 sm:px-12 mb-12">
            <blockquote
              ref={quoteRef}
              className="font-heading text-3xl sm:text-4xl lg:text-5xl text-foreground italic leading-[1.25] mb-6 text-balance"
            >
              “You prepare a table before me in the presence of my enemies;
              <br />
              you anoint my head with oil; my cup overflows.”
            </blockquote>
            <cite className="eyebrow-label text-primary not-italic">
              {SITE.scriptureReference}
            </cite>
          </div>

          {/* Narrative */}
          <div className="max-w-2xl mx-auto flex flex-col gap-5">
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-pretty">
              Our name carries deep meaning. Psalm 23 speaks of God’s abundant provision
              and care—a table prepared, a cup overflowing. We aim to extend that same
              hospitality to everyone who walks through our doors.
            </p>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-pretty">
              This café is more than a coffee shop. It’s a space where conversations happen,
              where strangers become friends, and where anyone can find a moment of peace
              in their busy day. No matter who you are or where you’ve been, you’re
              welcome here.
            </p>
            <p className="font-heading italic text-2xl text-primary pt-2">
              Your table is ready.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Community;
