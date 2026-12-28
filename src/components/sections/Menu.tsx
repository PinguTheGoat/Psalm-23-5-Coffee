import { FC } from 'react';
import pastries from '@/assets/images/pastries.webp';
import bottles from '@/assets/images/bottles.webp';
import { MENU_CATEGORIES, MenuItem } from '@/data/menu';
import TurningCup from '@/components/ui/TurningCup';
import { cn } from '@/lib/utils';

const IntensityDots: FC<{ level: number }> = ({ level }) => (
  <span
    role="img"
    aria-label={`Espresso strength ${level} out of 5`}
    className="inline-flex items-center gap-1 align-middle"
  >
    {Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={cn('size-[7px] rounded-full', i < level ? 'bg-primary' : 'bg-primary/20')}
      />
    ))}
  </span>
);

const Item: FC<{ item: MenuItem }> = ({ item }) => (
  <li className="grid grid-cols-[1fr_auto] gap-x-6 py-5 border-t border-foreground/15">
    <h4 className="text-xl sm:text-2xl leading-snug tracking-[-0.015em]">{item.name}</h4>
    <p className="text-lg sm:text-xl text-right font-semibold tabular-nums text-primary">
      {item.price}
    </p>
    <p className="mt-1 text-muted-foreground leading-relaxed">
      {item.description}
      {item.badge && <span className="font-semibold text-primary">. {item.badge}</span>}
    </p>
    {item.intensity && (
      <span className="self-end pb-1 justify-self-end">
        <IntensityDots level={item.intensity} />
      </span>
    )}
  </li>
);

const Category: FC<{ id: string; className?: string }> = ({ id, className }) => {
  const category = MENU_CATEGORIES.find((c) => c.id === id);
  if (!category) return null;
  return (
    <div className={className}>
      <h3 className="text-4xl lg:text-5xl">{category.title}</h3>
      <p className="mt-2 text-lg text-muted-foreground">{category.subtitle}</p>
      <ul className="mt-7 border-b border-foreground/15">
        {category.items.map((item) => (
          <Item key={item.name} item={item} />
        ))}
      </ul>
    </div>
  );
};

const Menu: FC = () => (
  <section id="menu" className="bg-background text-foreground">
    <div className="container-cafe pt-20 lg:pt-28 pb-20 lg:pb-28">
      <div className="grid lg:grid-cols-2 gap-x-12 gap-y-5 lg:items-end">
        <h2 className="section-title">Menu</h2>
        <p className="text-lg text-muted-foreground max-w-[52ch] leading-relaxed">
          Dots show espresso strength out of five. Prices may vary. Ask about our seasonal specials
          and plant-based milk options.
        </p>
      </div>

      {/* Hot on one side, iced on the other, the cup turning between them */}
      <div className="mt-14 lg:mt-16 grid gap-y-16 lg:grid-cols-[1fr_minmax(11rem,17rem)_1fr] lg:gap-x-8 xl:gap-x-12">
        <Category id="hot-coffee" />
        <div className="max-lg:hidden">
          <TurningCup className="sticky top-[22svh]" />
        </div>
        <Category id="iced-drinks" />
      </div>

      <div className="mt-16 lg:mt-24 grid gap-y-8 lg:grid-cols-2 lg:gap-x-16">
        <img
          src={pastries}
          alt="Topped croffles on dark green plates with gold rims"
          loading="lazy"
          decoding="async"
          className="w-full h-full max-lg:aspect-[4/3] lg:max-h-[42rem] object-cover rounded-xl"
        />
        <Category id="pastries-bites" />
      </div>
    </div>

    <div className="grid lg:grid-cols-2 bg-primary text-primary-foreground">
      <img
        src={bottles}
        alt="Three square bottles of Psalm 23:5 Spanish Latte on wooden slats"
        loading="lazy"
        decoding="async"
        className="w-full h-full max-h-[44rem] aspect-[4/3] object-cover"
      />
      <div className="flex flex-col justify-center px-5 sm:px-8 lg:px-16 py-16 lg:py-24">
        <h3 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.04]">Take a bottle home</h3>
        <ul className="mt-9 max-w-xl">
          {[
            ['Joy Spanish Latte', '₱125', 'Espresso shots with vanilla and condensed milk.'],
            ['Faithfulness Choco Drizzle', '₱120', 'Our signature blend of rich chocolates.'],
          ].map(([name, price, text]) => (
            <li
              key={name}
              className="grid grid-cols-[1fr_auto] gap-x-6 py-5 border-t border-primary-foreground/25"
            >
              <h4 className="text-2xl">{name}</h4>
              <p className="text-xl font-semibold tabular-nums text-accent-bright">{price}</p>
              <p className="mt-1 text-primary-foreground/85">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Menu;
