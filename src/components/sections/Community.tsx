import { FC } from 'react';

const Community: FC = () => (
  <section id="community" className="bg-sanctuary text-sanctuary-foreground">
    <div className="container-cafe py-24 lg:py-40 grid lg:grid-cols-12 gap-x-12 gap-y-12">
      <figure className="lg:col-span-8">
        <blockquote className="font-heading text-[2rem] sm:text-5xl lg:text-6xl leading-[1.14] tracking-[-0.025em] text-pretty">
          “You prepare a table before me in the presence of my enemies; you anoint my head with
          oil; my cup overflows.”
        </blockquote>
        <figcaption className="mt-7 text-xl text-accent-bright">Psalm 23:5</figcaption>
      </figure>
      <div className="lg:col-span-4 lg:self-end space-y-5 text-lg leading-relaxed text-sanctuary-foreground/85 max-w-[52ch]">
        <p>
          Our name carries deep meaning. We aim to extend that same hospitality to everyone who
          walks through our doors.
        </p>
        <p>No matter who you are or where you’ve been, you’re welcome here.</p>
      </div>
    </div>
  </section>
);

export default Community;
