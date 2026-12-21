import heroCafe from '@/assets/images/hero-cafe.jpg';
import coffeeLatte from '@/assets/images/coffee-latte.jpg';
import coffeeIced from '@/assets/images/coffee-iced.jpg';
import pastries from '@/assets/images/pastries.jpg';
import cafeStorefront from '@/assets/images/cafe-storefront.jpg';
import cafeSeating from '@/assets/images/cafe-seating.jpg';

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
  image: string;
  imageAlt: string;
  items: MenuItem[];
}

export interface SignatureFlightItem {
  id: string;
  index: string;
  flavorIndex: 0 | 1 | 2;
  name: string;
  price: string;
  tastingNote: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  accentHex: string;
}

export interface GalleryFrame {
  id: string;
  number: string;
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'hot-coffee',
    title: 'Hot Coffee',
    subtitle: 'Espresso pulls & warm comfort',
    image: coffeeLatte,
    imageAlt: 'Signature square coffee bottles on warm wooden slats',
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
    image: coffeeIced,
    imageAlt: 'Psalm 23:5 Coffee chilled iced drinks collection',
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
    image: pastries,
    imageAlt: 'Freshly baked pastries and croffles served on emerald and gold plates',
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
    index: '01',
    flavorIndex: 0,
    name: 'Love Psalm Signature Latte',
    price: '₱150',
    tastingNote:
      'Our strongest double espresso poured over velvet condensed milk—bold roasted depth balanced with golden warmth.',
    intensity: 5,
    accentHex: '#DFBF70',
  },
  {
    id: 'strawberry-matcha',
    index: '02',
    flavorIndex: 1,
    name: 'Time Strawberry Matcha',
    price: '₱120',
    tastingNote:
      'Ceremonial-grade matcha whisked over chilled milk and sweet strawberry purée—bright, layered, and refreshing.',
    intensity: 2,
    accentHex: '#8FBFA8',
  },
  {
    id: 'patience-mocha',
    index: '03',
    flavorIndex: 2,
    name: 'Patience Mocha Latte',
    price: '₱130',
    tastingNote:
      'Rich dark chocolate folded into espresso and milk, crowned with softly whipped cream for late-night study sessions.',
    intensity: 3,
    accentHex: '#C99B6B',
  },
];

export const GALLERY_FRAMES: GalleryFrame[] = [
  {
    id: 'evening-lounge',
    number: '01',
    title: 'The Twilight Student Lounge',
    caption: 'Warm Edison filaments, trailing greenery, and late-night conversations until midnight.',
    image: heroCafe,
    imageAlt: 'Psalm 23:5 Coffee outdoor garden lounge lit by warm Edison bulbs at night',
  },
  {
    id: 'loaded-croffles',
    number: '02',
    title: 'Golden Pastries & Bites',
    caption: 'Flaky, warm bakes plated on emerald and gold—crafted to linger over.',
    image: pastries,
    imageAlt: 'Artisan pastries served on dark green plates with gold rims',
  },
  {
    id: 'bottled-series',
    number: '03',
    title: 'The Bottled Cold Series',
    caption: 'Spanish Latte and Choco Drizzle bottled fresh in signature square glass flasks.',
    image: coffeeLatte,
    imageAlt: 'Square glass bottles of Psalm 23:5 Spanish Latte and Choco Drizzle on wood slats',
  },
  {
    id: 'garden-daylight',
    number: '04',
    title: 'Garden Canopy by Day',
    caption: 'Open-air tables beneath hanging ferns beside City College of Calamba.',
    image: cafeStorefront,
    imageAlt: 'Daytime view of Psalm 23:5 Coffee garden seating with hanging plants and menu easel',
  },
  {
    id: 'community-counter',
    number: '05',
    title: 'Where Neighbors Gather',
    caption: 'From morning espresso pulls to midnight study groups—there is always a seat ready.',
    image: cafeSeating,
    imageAlt: 'Guests gathered at the Psalm 23:5 Coffee counter framed by wooden fence and greenery',
  },
];
