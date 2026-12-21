export interface NavLinkItem {
  name: string;
  href: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  mapsUrl: string;
}

export interface SocialLink {
  name: 'Instagram' | 'Facebook';
  handle: string;
  href: string;
}

export const SITE = {
  name: 'Psalm 23:5 Coffee',
  shortName: 'Psalm 23:5',
  tagline: 'Coffee. Community. Comfort.',
  description: 'A place where every cup overflows with warmth.',
  scriptureQuote: '“You prepare a table before me”',
  scriptureFullQuote:
    '“You prepare a table before me in the presence of my enemies; you anoint my head with oil; my cup overflows.”',
  scriptureReference: '— Psalm 23:5',
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { name: 'Story', href: '#about' },
  { name: 'Flight', href: '#flight' },
  { name: 'Menu', href: '#menu' },
  { name: 'Lounge', href: '#lounge' },
  { name: 'Community', href: '#community' },
];

export const FOOTER_LINKS: NavLinkItem[] = [
  { name: 'Home', href: '#home' },
  { name: 'Our Story', href: '#about' },
  { name: 'Signature Flight', href: '#flight' },
  { name: 'Menu', href: '#menu' },
  { name: 'The Lounge', href: '#lounge' },
  { name: 'Visit Us', href: '#visit' },
];

export const BRANCHES: Branch[] = [
  {
    id: 'calamba',
    name: 'Calamba Branch',
    address: 'Beside City College of Calamba, Brgy. 7, Calamba, Laguna',
    mapsUrl: 'https://maps.app.goo.gl/gYpgP923dUijV5ZJ6',
  },
  {
    id: 'lipa',
    name: 'Lipa Branch',
    address: 'Inside National University Lipa, Batangas',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=National+University+Lipa+Batangas',
  },
];

export const HOURS = ['Monday–Sunday: 11 AM–12 AM'] as const;

export const CONTACT = {
  phoneDisplay: '+63 915 538 0243',
  phoneHref: 'tel:+639155380243',
  email: '235psalms@gmail.com',
  emailHref: 'mailto:235psalms@gmail.com',
} as const;

export const SOCIALS: SocialLink[] = [
  {
    name: 'Instagram',
    handle: '@psalm.23_5',
    href: 'https://www.instagram.com/psalm.23_5/',
  },
  {
    name: 'Facebook',
    handle: '@psalm23.5coffee',
    href: 'https://www.facebook.com/psalm23.5coffee',
  },
];
