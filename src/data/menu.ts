export interface MenuItem {
  name: string;
  description: string;
  price: string;
  badge?: 'Signature' | 'Bestseller';
  intensity?: 1 | 2 | 3 | 4 | 5;
}

export interface MenuCategory {
  id: string;
  title: string;
  subtitle: string;
  items: MenuItem[];
}

export interface SignatureFlightItem {
  id: string;
  name: string;
  price: string;
  tastingNote: string;
  intensity: 1 | 2 | 3 | 4 | 5;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'hot-coffee',
    title: 'Hot Coffee',
    subtitle: 'Espresso pulls & warm comfort',
    items: [
      {
        name: 'Kindness Americano',
        description: 'Espresso diluted in hot water',
        price: '₱90',
        intensity: 5,
      },
      {
        name: 'Generosity Latte',
        description: 'Espresso shots mixed with full milk',
        price: '₱120',
        intensity: 4,
      },
      {
        name: 'Peace Caramel Macchiato',
        description: 'Espresso shots with milk, vanilla, and a drizzle of caramel',
        price: '₱120',
        intensity: 2,
      },
      {
        name: 'Gentleness Vanilla Latte',
        description: 'Espresso shots with milk and the aroma of vanilla',
        price: '₱120',
        intensity: 1,
      },
      {
        name: 'Goodness Espresso Matcha',
        description: 'Espresso shots mixed with milk and matcha',
        price: '₱120',
        intensity: 2,
      },
    ],
  },
  {
    id: 'iced-drinks',
    title: 'Iced Drinks',
    subtitle: 'Chilled signature pours & matcha',
    items: [
      {
        name: 'Faithfulness Choco Drizzle',
        description: 'Our signature blend of rich chocolates',
        price: '₱120',
        badge: 'Signature',
        intensity: 3,
      },
      {
        name: 'Joy Spanish Latte',
        description: 'Espresso shots with vanilla and condensed milk',
        price: '₱125',
        intensity: 3,
      },
      {
        name: 'Patience Mocha Latte',
        description: 'Espresso shots with milk, chocolate, and whipped cream on top',
        price: '₱130',
        intensity: 2,
      },
      {
        name: 'Love Psalm Signature Latte',
        description: 'Our strongest espresso shots balanced with sweetness and creaminess',
        price: '₱150',
        badge: 'Signature',
        intensity: 5,
      },
      {
        name: 'Time Strawberry Matcha',
        description: 'Matcha with full milk and strawberry',
        price: '₱120',
      },
    ],
  },
  {
    id: 'pastries-bites',
    title: 'Pastries & Bites',
    subtitle: 'Freshly baked pairings',
    items: [
      { name: 'Butter Croissant', description: 'Flaky and golden', price: '₱85' },
      { name: 'Chocolate Croissant', description: 'Dark chocolate filled', price: '₱95' },
      { name: 'Banana Bread', description: 'Homemade and moist', price: '₱75' },
      { name: 'Carrot Cake', description: 'With cream cheese frosting', price: '₱95' },
      { name: 'Cookies', description: 'Assorted flavors', price: '₱55' },
    ],
  },
];

export const SIGNATURE_FLIGHT: SignatureFlightItem[] = [
  {
    id: 'signature-latte',
    name: 'Love Psalm Signature Latte',
    price: '₱150',
    tastingNote:
      'Our strongest double espresso poured over velvet condensed milk—bold roasted depth balanced with golden warmth.',
    intensity: 5,
  },
  {
    id: 'strawberry-matcha',
    name: 'Time Strawberry Matcha',
    price: '₱120',
    tastingNote:
      'Ceremonial-grade matcha whisked over chilled milk and sweet strawberry purée—bright, layered, and refreshing.',
    intensity: 2,
  },
  {
    id: 'patience-mocha',
    name: 'Patience Mocha Latte',
    price: '₱130',
    tastingNote:
      'Rich dark chocolate folded into espresso and milk, crowned with softly whipped cream for late-night study sessions.',
    intensity: 3,
  },
];
