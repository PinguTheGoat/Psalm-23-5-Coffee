import { FC } from 'react';
import cafeStorefront from '@/assets/images/cafe-storefront.webp';

const values = [
  {
    title: 'Quality coffee',
    description:
      'Every cup is crafted with care, using ethically sourced beans roasted to perfection.',
  },
  {
    title: 'Community',
    description: 'A gathering place where neighbors become friends and everyone belongs.',
  },
  {
    title: 'Hospitality',
    description: 'Inspired by the warmth of Psalm 23:5, we serve with love and grace.',
  },
];

const About: FC = () => (
  <section id="about" className="bg-background text-foreground">
    <div className="container-cafe py-24 lg:py-36">
      <div className="grid lg:grid-cols-12 gap-x-12 gap-y-12 lg:items-center">
        <img
          src={cafeStorefront}
          alt="Green tables under hanging plants at the open-air café, with the menu board at the entrance"
          loading="lazy"
          decoding="async"
          className="lg:col-span-6 w-full aspect-[4/5] object-cover rounded-xl"
        />
        <div className="lg:col-span-6 lg:pl-6">
          <h2 className="section-title">A table prepared for you</h2>
          <div className="mt-8 max-w-[60ch] space-y-5 text-lg leading-relaxed">
            <p>
              At Psalm 23:5 Coffee, we believe in the quiet power of gathering together. Inspired
              by the scripture that speaks of a table prepared with love and abundance, our café is
              a space where every visitor is welcomed like family.
            </p>
            <p className="text-muted-foreground">
              Whether you’re meeting friends, studying late, or finding a quiet moment, there’s
              always a seat at our table for you.
            </p>
          </div>
          <dl className="mt-12 space-y-6">
            {values.map((value) => (
              <div key={value.title} className="grid sm:grid-cols-[11rem_1fr] gap-x-6 gap-y-1">
                <dt className="font-heading font-medium text-2xl tracking-[-0.02em]">{value.title}</dt>
                <dd className="text-muted-foreground leading-relaxed max-w-[46ch] sm:pt-1">
                  {value.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </section>
);

export default About;
