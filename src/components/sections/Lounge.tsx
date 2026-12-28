import { FC } from 'react';
import heroCafe from '@/assets/images/hero-cafe.webp';

const Lounge: FC = () => (
  <section id="lounge" className="relative bg-sanctuary text-sanctuary-foreground">
    <img
      src={heroCafe}
      alt="The café at night: string lights over full tables, seen from the wet street"
      loading="lazy"
      decoding="async"
      className="w-full h-[78svh] lg:h-[104svh] object-cover object-[42%_40%] lg:object-[50%_38%]"
    />
    <div
      className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-sanctuary via-sanctuary/70 to-transparent"
      aria-hidden="true"
    />
    <div className="absolute inset-x-0 bottom-0">
      <div className="container-cafe pb-10 lg:pb-16 grid lg:grid-cols-2 gap-x-12 gap-y-4 lg:items-end">
        <h2 className="section-title">Open until midnight</h2>
        <p className="text-lg leading-relaxed max-w-[48ch] text-sanctuary-foreground/90">
          Warm lights, trailing greenery and late-night conversations. Bring your books or your
          friends, and stay a while.
        </p>
      </div>
    </div>
  </section>
);

export default Lounge;
