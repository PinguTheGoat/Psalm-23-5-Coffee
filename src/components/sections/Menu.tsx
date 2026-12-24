import { FC, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { BottleShowcase } from '@/components/three/BottleShowcase';
import { MENU_CATEGORIES, MenuCategory } from '@/data/menu';
import { Flip, gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const IntensityDots: FC<{ level: number }> = ({ level }) => (
  <span
    className="inline-flex items-center gap-1"
    aria-label={`Espresso intensity ${level} out of 5`}
  >
    {Array.from({ length: 5 }, (_, idx) => (
      <span
        key={idx}
        className={cn(
          'size-1.5 rounded-full',
          idx < level ? 'bg-primary' : 'bg-primary/20',
        )}
      />
    ))}
  </span>
);

const MenuCategoryCard: FC<{ category: MenuCategory }> = ({ category }) => (
  <article
    data-flip-id={`cat-${category.id}`}
    className="menu-flip-card group clay-card card-hover overflow-hidden flex flex-col"
  >
    {/* Category Header Image */}
    <div className="relative h-48 overflow-hidden border-b border-foreground/[0.08]">
      <img
        src={category.image}
        alt={category.imageAlt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-sanctuary/92 via-sanctuary/35 to-transparent" />
      <div className="absolute bottom-4 left-6 right-6">
        <p className="eyebrow-label text-accent-bright mb-1">{category.subtitle}</p>
        <h3 className="font-heading text-3xl text-sanctuary-foreground">
          {category.title}
        </h3>
      </div>
    </div>

    {/* Menu Items Ledger */}
    <div className="p-6 lg:p-7 flex flex-col divide-y divide-foreground/[0.08] flex-1">
      {category.items.map((item) => (
        <div
          key={item.name}
          className="py-3.5 first:pt-0 last:pb-0 flex justify-between items-start gap-4"
        >
          <div className="min-w-0 flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-medium text-foreground">{item.name}</h4>
              {item.badge && (
                <Badge
                  variant="secondary"
                  className="font-medium border border-primary/15 bg-secondary/75 text-secondary-foreground"
                >
                  {item.badge}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {item.description}
            </p>
            {item.intensity && <IntensityDots level={item.intensity} />}
          </div>
          <span className="text-primary font-semibold tabular-nums shrink-0 pt-0.5">
            {item.price}
          </span>
        </div>
      ))}
    </div>
  </article>
);

const Menu: FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const gridRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const visibleCategories =
    selectedCategory === 'all'
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((cat) => cat.id === selectedCategory);

  const handleSelectCategory = (id: string) => {
    if (id === selectedCategory) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && gridRef.current) {
      flipStateRef.current = Flip.getState('.menu-flip-card');
    } else {
      flipStateRef.current = null;
    }
    setSelectedCategory(id);
  };

  useGSAP(
    () => {
      if (!flipStateRef.current) return;
      Flip.from(flipStateRef.current, {
        duration: 0.45,
        ease: 'power2.inOut',
        absolute: false,
        scale: true,
        stagger: 0.05,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' },
          ),
      });
      flipStateRef.current = null;
    },
    { dependencies: [selectedCategory], scope: gridRef },
  );

  return (
    <section
      id="menu"
      className="relative section-padding bg-gradient-to-b from-clay-sage/50 via-clay-sage/35 to-background text-foreground overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_18%_12%,hsl(38_66%_58%_/_0.08),transparent_44%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 container-cafe">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-accent/70" aria-hidden="true" />
              <span className="eyebrow-label text-secondary-foreground">
                03 / The Menu
              </span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-foreground leading-[1.05] text-balance">
              Crafted for Quiet Moments
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg text-pretty">
              Carefully crafted drinks and treats made with love, perfect for your moment
              of rest.
            </p>
          </div>

          {/* Filter Pills (GSAP Flip enabled) */}
          <div
            role="group"
            aria-label="Filter menu categories"
            className="flex flex-wrap gap-2.5"
          >
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={cn(
                'rounded-full px-5 py-2.5 text-sm font-semibold transition-[transform,background-color,color,box-shadow,border-color] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                selectedCategory === 'all'
                  ? 'btn-primary py-2.5 px-5'
                  : 'clay-card rounded-full py-2.5 px-5 text-foreground/80 hover:text-primary hover:border-accent/40',
              )}
            >
              All
            </button>
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelectCategory(category.id)}
                aria-pressed={selectedCategory === category.id}
                className={cn(
                  'rounded-full px-5 py-2.5 text-sm font-semibold transition-[transform,background-color,color,box-shadow,border-color] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selectedCategory === category.id
                    ? 'btn-primary py-2.5 px-5'
                    : 'clay-card rounded-full py-2.5 px-5 text-foreground/80 hover:text-primary hover:border-accent/40',
                )}
              >
                {category.title}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div
          ref={gridRef}
          className={cn(
            'grid gap-8',
            selectedCategory === 'all'
              ? 'md:grid-cols-2 lg:grid-cols-3'
              : 'max-w-xl mx-auto',
          )}
        >
          {visibleCategories.map((category) => (
            <MenuCategoryCard key={category.id} category={category} />
          ))}
        </div>

        <p className="text-center text-muted-foreground text-sm mt-8">
          * Prices may vary. Ask about our seasonal specials and plant-based milk options.
        </p>

        {/* Second 3D Object: Interactive Bottled Cold Series Showcase */}
        <BottleShowcase />
      </div>
    </section>
  );
};

export default Menu;
