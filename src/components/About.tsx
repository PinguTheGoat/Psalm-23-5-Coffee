import { FC } from 'react';
import { Heart, Users, Coffee } from 'lucide-react';
import cafeStorefront from '@/assets/cafe-storefront.jpg';

const About: FC = () => {
  const values = [
    {
      icon: Coffee,
      title: 'Quality Coffee',
      description: 'Every cup is crafted with care, using ethically sourced beans roasted to perfection.',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'A gathering place where neighbors become friends and everyone belongs.',
    },
    {
      icon: Heart,
      title: 'Hospitality',
      description: 'Inspired by the warmth of Psalm 23:5, we serve with love and grace.',
    },
  ];

  return (
    <section id="about" className="section-padding bg-background">
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-secondary font-medium tracking-widest uppercase text-sm">
            Our Story
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6">
            A Table Prepared for You
          </h2>
          <div className="divider-leaf" />
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={cafeStorefront} 
                alt="Psalm 23:5 Coffee storefront with hanging plants and warm lighting" 
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
            </div>
            {/* Decorative accent */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-secondary/30 rounded-full -z-10" />
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-accent/20 rounded-full -z-10" />
          </div>

          {/* Text Content */}
          <div>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6 text-justify">
              At Psalm 23:5 Coffee, we believe in the simple power of gathering together. 
              Inspired by the scripture that speaks of a table prepared with love and abundance, 
              our café is a space where every visitor is welcomed like family.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-justify">
              Nestled among trailing plants and warm Edison lights, our garden-style café 
              invites you to slow down, savor your coffee, and connect with others. 
              Whether you're meeting friends, finding a quiet moment, or discovering our 
              community, there's always a seat at our table for you.
            </p>

            {/* Values */}
            <div className="grid gap-6">
              {values.map((value) => (
                <div key={value.title} className="flex gap-4 items-start">
                  <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center shrink-0">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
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
