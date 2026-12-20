import { FC } from 'react';
import { MapPin, Clock, Phone, Instagram } from 'lucide-react';
import cafeSeating from '@/assets/images/cafe-seating.jpg';
import { BRANCHES, CONTACT, HOURS, SOCIALS } from '@/data/site';

const Visit: FC = () => {
  const instagram = SOCIALS.find((item) => item.name === 'Instagram');

  return (
    <section id="visit" className="section-padding bg-background">
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-secondary-foreground font-medium tracking-widest uppercase text-sm">
            Find Us
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
            Visit Our Café
          </h2>
          <div className="divider-leaf" />
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Contact Information (first in DOM to match visual reading order) */}
          <div>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-pretty">
              We’d love to welcome you to our cozy space. Drop by for a cup of coffee,
              catch up with friends, or simply enjoy a peaceful moment surrounded by
              greenery and warm light.
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              {/* Location */}
              <div className="p-6 rounded-2xl bg-secondary/20">
                <div className="size-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                  <MapPin className="size-6 text-primary-foreground" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                  Location
                </h3>
                <div className="flex flex-col gap-3">
                  {BRANCHES.map((branch) => (
                    <div key={branch.id}>
                      <p className="uppercase text-xs font-semibold tracking-wider text-foreground">
                        {branch.name}
                      </p>
                      <p className="text-muted-foreground text-sm">{branch.address}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hours */}
              <div className="p-6 rounded-2xl bg-secondary/20">
                <div className="size-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                  <Clock className="size-6 text-primary-foreground" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                  Hours
                </h3>
                {HOURS.map((hour) => (
                  <p key={hour} className="text-muted-foreground text-sm">
                    {hour}
                  </p>
                ))}
              </div>

              {/* Contact */}
              <div className="p-6 rounded-2xl bg-secondary/20">
                <div className="size-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                  <Phone className="size-6 text-primary-foreground" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                  Contact
                </h3>
                <div className="flex flex-col gap-1.5 text-sm">
                  <a
                    href={CONTACT.phoneHref}
                    className="text-primary underline underline-offset-4 hover:text-primary/80 w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                  <a
                    href={CONTACT.emailHref}
                    className="text-primary underline underline-offset-4 hover:text-primary/80 w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {CONTACT.email}
                  </a>
                </div>
              </div>

              {/* Social */}
              {instagram && (
                <div className="p-6 rounded-2xl bg-secondary/20">
                  <div className="size-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                    <Instagram className="size-6 text-primary-foreground" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                    Social
                  </h3>
                  <div className="flex flex-col gap-1 text-sm">
                    <a
                      href={instagram.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-4 hover:text-primary/80 w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {instagram.handle}
                    </a>
                    <p className="text-muted-foreground">Follow for updates</p>
                  </div>
                </div>
              )}
            </div>

            {/* Branch Direction CTAs */}
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={BRANCHES[0].mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-accent"
              >
                <MapPin className="size-4" aria-hidden="true" />
                Directions to Calamba
              </a>
              <a
                href={BRANCHES[1].mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <MapPin className="size-4" aria-hidden="true" />
                Directions to Lipa
              </a>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl outline outline-1 -outline-offset-1 outline-black/10">
              <img
                src={cafeSeating}
                alt="Cozy café seating with plants and warm lighting"
                className="w-full h-auto object-cover"
              />
            </div>
            {/* Decorative elements */}
            <div
              className="absolute -bottom-4 -left-4 size-24 bg-secondary/40 rounded-full -z-10"
              aria-hidden="true"
            />
            <div
              className="absolute -top-4 -right-4 size-16 bg-accent/30 rounded-full -z-10"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Visit;
