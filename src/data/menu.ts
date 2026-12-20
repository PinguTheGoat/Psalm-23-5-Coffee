import coffeeLatte from '@/assets/images/coffee-latte.jpg';
import coffeeIced from '@/assets/images/coffee-iced.jpg';
import pastries from '@/assets/images/pastries.jpg';

export interface MenuItem {
  name: string;
  description: string;
  price: string;
  badge?: 'Signature' | 'Bestseller';
}

export interface MenuCategory {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  items: MenuItem[];
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'hot-coffee',
    title: 'Hot Coffee',
    image: coffeeLatte,
    imageAlt: 'Hot latte with latte art in a ceramic cup',
    items: [
      { name: 'Kindness Americano', description: 'Espresso diluted in hot water', price: '₱90' },
      { name: 'Generosity Latte', description: 'Espresso shots mixed with full milk', price: '₱120' },
      {
        name: 'Peace Caramel Macchiato',
        description: 'Espresso shots with milk, vanilla, and a drizzle of caramel',
        price: '₱120',
      },
      {
        name: 'Gentleness Vanilla Latte',
        description: 'Espresso shots with milk and the aroma of vanilla',
        price: '₱120',
      },
      {
        name: 'Goodness Espresso Matcha',
        description: 'Espresso shots mixed with milk and matcha',
        price: '₱120',
      },
    ],
  },
  {
    id: 'iced-drinks',
    title: 'Iced Drinks',
    image: coffeeIced,
    imageAlt: 'Chilled iced coffee in a clear glass',
    items: [
      {
        name: 'Faithfulness Choco Drizzle',
        description: 'Our signature blend of rich chocolates',
        price: '₱120',
        badge: 'Signature',
      },
      {
        name: 'Joy Spanish Latte',
        description: 'Espresso shots with vanilla and condensed milk',
        price: '₱125',
      },
      {
        name: 'Patience Mocha Latte',
        description: 'Espresso shots with milk, chocolate, and whipped cream on top',
        price: '₱130',
      },
      {
        name: 'Love Psalm Signature Latte',
        description: 'Our strongest espresso shots balanced with sweetness and creaminess',
        price: '₱150',
        badge: 'Signature',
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
    image: pastries,
    imageAlt: 'Freshly baked croissants and pastries on a tray',
    items: [
      { name: 'Butter Croissant', description: 'Flaky and golden', price: '₱85' },
      { name: 'Chocolate Croissant', description: 'Dark chocolate filled', price: '₱95' },
      { name: 'Banana Bread', description: 'Homemade and moist', price: '₱75' },
      { name: 'Carrot Cake', description: 'With cream cheese frosting', price: '₱95' },
      { name: 'Cookies', description: 'Assorted flavors', price: '₱55' },
    ],
  },
];
