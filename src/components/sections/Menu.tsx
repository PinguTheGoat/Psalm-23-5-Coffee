import { FC } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MENU_CATEGORIES, MenuCategory } from '@/data/menu';
import { cn } from '@/lib/utils';

const MenuCategoryCard: FC<{ category: MenuCategory }> = ({ category }) => (
  <article className="card-cafe overflow-hidden group">
    {/* Category Image */}
    <div className="relative h-48 -mx-6 -mt-6 lg:-mx-8 lg:-mt-8 mb-6 overflow-hidden outline outline-1 -outline-offset-1 outline-black/10">
      <img
        src={category.image}
        alt={category.imageAlt}
        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
      <h3 className="absolute bottom-4 left-6 font-heading text-2xl text-foreground">
        {category.title}
      </h3>
    </div>

    {/* Menu Items */}
    <div className="flex flex-col gap-4">
      {category.items.map((item) => (
        <div key={item.name} className="flex justify-between items-start gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-medium text-foreground">{item.name}</h4>
              {item.badge && (
                <Badge variant="secondary" className="font-medium">
                  {item.badge}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </div>
          <span className="text-primary font-semibold tabular-nums shrink-0">
            {item.price}
          </span>
        </div>
      ))}
    </div>
  </article>
);

const Menu: FC = () => {
  return (
    <section
      id="menu"
      className="section-padding"
      style={{ background: 'var(--gradient-sage)' }}
    >
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-secondary-foreground font-medium tracking-widest uppercase text-sm">
            What We Serve
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6 text-balance">
            Our Menu
          </h2>
          <div className="divider-leaf" />
          <p className="text-muted-foreground mt-6 max-w-lg mx-auto text-pretty">
            Carefully crafted drinks and treats made with love, perfect for your moment of rest.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <div className="flex justify-center mb-10">
            <TabsList className="h-auto flex-wrap justify-center gap-1 bg-card/80 p-1.5 rounded-full border border-border/60">
              <TabsTrigger value="all" className="rounded-full px-4 py-2">
                All
              </TabsTrigger>
              {MENU_CATEGORIES.map((category) => (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="rounded-full px-4 py-2"
                >
                  {category.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="all" className="mt-0">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {MENU_CATEGORIES.map((category) => (
                <MenuCategoryCard key={category.id} category={category} />
              ))}
            </div>
          </TabsContent>

          {MENU_CATEGORIES.map((category) => (
            <TabsContent key={category.id} value={category.id} className="mt-0">
              <div className={cn('max-w-lg mx-auto')}>
                <MenuCategoryCard category={category} />
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Note */}
        <p className="text-center text-muted-foreground text-sm mt-10">
          * Prices may vary. Ask about our seasonal specials and plant-based milk options.
        </p>
      </div>
    </section>
  );
};

export default Menu;
