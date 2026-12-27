export type RGB = readonly [number, number, number];

/** The four portfolio pages, plus `other` for anything else (the 404 page). */
export type PageKey = 'home' | 'path' | 'projects' | 'contact' | 'other';

/** How one page looks: background, its beams of light and the text colour. */
export type PageLook = {
  bg: RGB;
  /** Beam colour and opacity, and the colour once through the lens. */
  line: RGB;
  focus: RGB;
  a: number;
  ink: string;
  /** Direction of the light, in radians. */
  angle: number;
  /** Beam period and focal length, as fractions of the page's short side. */
  beam: number;
  focal: number;
  /** Beams sliding sideways, in periods per second. */
  drift: number;
};

const HOME: PageLook = { bg: [124, 147, 178], line: [255, 255, 255], focus: [255, 255, 255], a: 0.13, ink: '#14191D', angle: -0.32, beam: 0.09, focal: 0.62, drift: 0.05 };

export const PAGES: Record<PageKey, PageLook> = {
  home: HOME,
  path: { bg: [236, 237, 232], line: [92, 116, 150], focus: [92, 116, 150], a: 0.1, ink: '#14191D', angle: 0.12, beam: 0.075, focal: 0.7, drift: 0.05 },
  projects: { bg: [16, 20, 24], line: [124, 147, 178], focus: [169, 229, 196], a: 0.1, ink: '#ECEDE8', angle: 0.62, beam: 0.1, focal: 0.55, drift: 0.05 },
  contact: { bg: [36, 65, 110], line: [163, 175, 194], focus: [190, 210, 235], a: 0.12, ink: '#F1F3F0', angle: -0.62, beam: 0.085, focal: 0.6, drift: 0.05 },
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
