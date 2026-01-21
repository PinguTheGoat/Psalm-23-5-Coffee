import { FC } from 'react';
import coffeeLatte from '@/assets/coffee-latte.jpg';
import coffeeIced from '@/assets/coffee-iced.jpg';
import pastries from '@/assets/pastries.jpg';

interface MenuItem {
  name: string;
  description: string;
  price: string;
}

interface MenuCategory {
  title: string;
  image: string;
  items: MenuItem[];
}

const Menu: FC = () => {
  const menuCategories: MenuCategory[] = [
    {
      title: 'Hot Coffee',
      image: coffeeLatte,
      items: [
        { name: 'Kindness Americano', description: 'Espresso dilluted in water over ice', price: '₱90' },
        { name: 'Generosity Latte', description: 'Espresso shots mixed with full milk', price: '₱120' },
        { name: 'Peace Caramel Macchiato', description: 'Espresso shots with milk, vanilla and a drizzle of caramel', price: '₱120' },
        { name: 'Gentleness Vanilla Latte', description: 'Espresso shots with milk and the aroma of vanilla', price: '₱120' },
        { name: 'Goodness Espresso Matcha', description: 'Espresso shots mixed with milk and matcha', price: '₱120' },
      ],
    },
    {
      title: 'Iced Drinks',
      image: coffeeIced,
      items: [
        { name: 'Faithfulness Choco Drizzle', description: 'Our signature blend of the famous chocolates', price: '₱120' },
        { name: 'Joy Spanish Latte', description: 'Espresso shots with vanilla and condensed milk', price: '₱125' },
        { name: 'Patience Mocha Latte', description: 'Espresso shots with milk, choco and whipped cream on top', price: '₱130' },
        { name: 'Love Psalm Signature Latte', description: 'Our strongest espresso shots but with the balance of sweetness and creaminess', price: '₱150' },
        { name: 'Time Strawberry Matcha', description: 'Matcha with full milk and strawberry', price: '₱120' },
      ],
    },
    {
      title: 'Pastries & Bites',
      image: pastries,
      items: [
        { name: 'Butter Croissant', description: 'Flaky & golden', price: '₱85' },
        { name: 'Chocolate Croissant', description: 'Dark chocolate filled', price: '₱95' },
        { name: 'Banana Bread', description: 'Homemade & moist', price: '₱75' },
        { name: 'Carrot Cake', description: 'With cream cheese', price: '₱95' },
        { name: 'Cookies', description: 'Assorted flavors', price: '₱55' },
      ],
    },
  ];

  return (
    <section id="menu" className="section-padding" style={{ background: 'var(--gradient-sage)' }}>
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-secondary-foreground font-medium tracking-widest uppercase text-sm">
            What We Serve
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6">
            Our Menu
          </h2>
          <div className="divider-leaf" />
          <p className="text-muted-foreground mt-6 max-w-lg mx-auto">
            Carefully crafted drinks and treats made with love, perfect for your moment of rest.
          </p>
        </div>

        {/* Menu Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {menuCategories.map((category) => (
            <div 
              key={category.title} 
              className="card-cafe overflow-hidden group"
            >
              {/* Category Image */}
              <div className="relative h-48 -mx-6 -mt-6 lg:-mx-8 lg:-mt-8 mb-6 overflow-hidden">
                <img 
                  src={category.image} 
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                <h3 className="absolute bottom-4 left-6 font-heading text-2xl text-foreground">
                  {category.title}
                </h3>
              </div>

              {/* Menu Items */}
              <div className="space-y-4">
                {category.items.map((item) => (
                  <div key={item.name} className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-foreground">{item.name}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                    <span className="text-primary font-semibold ml-4 shrink-0">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Note */}
        <p className="text-center text-muted-foreground text-sm mt-10">
          * Prices may vary. Ask about our seasonal specials and plant-based milk options.
        </p>
      </div>
    </section>
  );
};

export default Menu;
