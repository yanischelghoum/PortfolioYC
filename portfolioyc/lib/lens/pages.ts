export type RGB = readonly [number, number, number];

/** The four portfolio pages, plus `other` for anything else (the 404 page). */
export type PageKey = 'home' | 'path' | 'projects' | 'contact' | 'other';

/** How one page looks: background, the strand ribbon and the text colour. */
export type PageLook = {
  bg: RGB;
  line: RGB;
  /** Strand opacity. */
  a: number;
  ink: string;
  /** Ribbon centre line, amplitude, frequency, twist, spread and phases. */
  cy: number;
  amp: number;
  f: number;
  tw: number;
  sp: number;
  ph: number;
  ph2: number;
};

const HOME: PageLook = { bg: [124, 147, 178], line: [255, 255, 255], a: 0.62, ink: '#14191D', cy: 0.5, amp: 0.2, f: 3.4, tw: 3.1, sp: 0.34, ph: 0, ph2: 0.4 };

export const PAGES: Record<PageKey, PageLook> = {
  home: HOME,
  path: { bg: [236, 237, 232], line: [92, 116, 150], a: 0.36, ink: '#14191D', cy: 0.56, amp: 0.16, f: 2.4, tw: 4.4, sp: 0.3, ph: 2.2, ph2: 1.6 },
  projects: { bg: [16, 20, 24], line: [124, 147, 178], a: 0.4, ink: '#ECEDE8', cy: 0.46, amp: 0.26, f: 2.9, tw: 2.6, sp: 0.4, ph: 4.1, ph2: 2.9 },
  // #24416E: dark, so light ink and strands mixed 58% toward white.
  contact: { bg: [36, 65, 110], line: [163, 175, 194], a: 0.4, ink: '#F1F3F0', cy: 0.58, amp: 0.18, f: 3.9, tw: 3.6, sp: 0.32, ph: 5.3, ph2: 0.9 },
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
/** Number of strands in the ribbon (60% of it under 760 px wide). */
export const STRANDS = 62;
/** Transition speed multiplier. */
export const SPEED = 1;
