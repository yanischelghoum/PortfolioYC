export type RGB = readonly [number, number, number];

/** The four portfolio pages, plus `other` for anything else (the 404 page). */
export type PageKey = 'home' | 'path' | 'projects' | 'contact' | 'other';

/** How one page looks: background, its eye chart and the text colour. */
export type PageLook = {
  bg: RGB;
  /** Letter colour, with its opacity at rest and next to the pointer. */
  line: RGB;
  a: number;
  lit: number;
  ink: string;
  /** Height of the largest line, as a fraction of the page. */
  top: number;
  /** Largest line at the bottom instead of the top. */
  flip?: boolean;
};

const HOME: PageLook = { bg: [124, 147, 178], line: [255, 255, 255], a: 0.2, lit: 0.8, ink: '#14191D', top: 0.12 };

export const PAGES: Record<PageKey, PageLook> = {
  home: HOME,
  path: { bg: [236, 237, 232], line: [92, 116, 150], a: 0.2, lit: 0.75, ink: '#14191D', top: 0.12, flip: true },
  projects: { bg: [16, 20, 24], line: [124, 147, 178], a: 0.2, lit: 0.75, ink: '#ECEDE8', top: 0.12 },
  contact: { bg: [36, 65, 110], line: [163, 175, 194], a: 0.19, lit: 0.7, ink: '#F1F3F0', top: 0.12, flip: true },
  other: HOME,
};

export const ROUTES: Record<Exclude<PageKey, 'other'>, string> = {
  home: '/',
  path: '/path',
  projects: '/projects',
  contact: '/contact',
};

export function pageFromPath(pathname: string): PageKey {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const hit = (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).find((k) => ROUTES[k] === clean);
  return hit ?? 'other';
}

/** Lens highlight and code-view tint. */
export const ACCENT = '#A9E5C4';
export const ACCENT_RGB: RGB = [169, 229, 196];
/** Transition speed multiplier. */
export const SPEED = 1;
