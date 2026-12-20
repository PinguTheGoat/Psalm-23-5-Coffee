import { FC } from 'react';
import { Heart, Users, Coffee } from 'lucide-react';
import cafeStorefront from '@/assets/images/cafe-storefront.jpg';

const values = [
  {
    icon: Coffee,
    title: 'Quality Coffee',
    description:
      'Every cup is crafted with care, using ethically sourced beans roasted to perfection.',
  },
  {
    icon: Users,
    title: 'Community',
    description:
      'A gathering place where neighbors become friends and everyone belongs.',
  },
  {
    icon: Heart,
    title: 'Hospitality',
    description:
      'Inspired by the warmth of Psalm 23:5, we serve with love and grace.',
  },
];

const About: FC = () => {
  return (
    <section id="about" className="section-padding bg-background">
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-secondary-foreground font-medium tracking-widest uppercase text-sm">
            Our Story
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
            A Table Prepared for You
          </h2>
          <div className="divider-leaf" />
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl outline outline-1 -outline-offset-1 outline-black/10">
              <img
                src={cafeStorefront}
                alt="Psalm 23:5 Coffee storefront with hanging plants and warm lighting"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
            </div>
            {/* Decorative accents */}
            <div
              className="absolute -bottom-6 -right-6 size-32 bg-secondary/30 rounded-full -z-10"
              aria-hidden="true"
            />
            <div
              className="absolute -top-6 -left-6 size-24 bg-accent/20 rounded-full -z-10"
              aria-hidden="true"
            />
          </div>

          {/* Text Content */}
          <div>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6 text-start text-pretty">
              At Psalm 23:5 Coffee, we believe in the simple power of gathering together.
              Inspired by the scripture that speaks of a table prepared with love and abundance,
              our café is a space where every visitor is welcomed like family.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-start text-pretty">
              Nestled among trailing plants and warm Edison lights, our garden-style café
              invites you to slow down, savor your coffee, and connect with others.
              Whether you’re meeting friends, finding a quiet moment, or discovering our
              community, there’s always a seat at our table for you.
            </p>

            {/* Values */}
            <div className="grid gap-6">
              {values.map((value) => (
                <div key={value.title} className="flex gap-4 items-start">
                  <div className="size-12 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <value.icon className="size-6 text-primary" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-lg font-semibold text-foreground mb-1">
                      {value.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {value.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
