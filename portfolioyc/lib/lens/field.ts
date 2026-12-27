import { cl, rgb } from './math';
import type { PageLook } from './pages';

export type FieldState = {
  W: number;
  H: number;
  time: number;
  /** The lens: where it is and its power (1 at rest, it wobbles as it refocuses). */
  x: number;
  y: number;
  power: number;
};

/** Width of one beam, as a fraction of its period. */
const FILL = 0.5;
/** Glass thickness at the centre, relative to the aperture. */
const BULGE = 0.17;

/**
 * The background: flat beams of light crossing the page. A thin lens bends
 * the ones that go through it, so they narrow, cross at the focal point and
 * fan out again behind it; the others carry straight on. `mag` zooms the
 * picture around (mx, my), used inside the transition lens.
 */
export function drawField(g: CanvasRenderingContext2D, c: PageLook, s: FieldState, mag: number, mx: number, my: number) {
  const { W, H } = s;
  const U = Math.min(W, H);
  const far = Math.hypot(W, H) * 1.1;
  const period = cl(U * c.beam, 34, 120);
  const R = U * 0.31;
  const focal = (U * c.focal) / s.power;

  g.save();
  g.translate(mx, my);
  g.scale(mag, mag);
  g.translate(s.x - mx, s.y - my);
  g.rotate(c.angle);

  // From here x runs along the light and y across it, with the lens at (0, 0).
  // The beams belong to the page, not to the lens: they stay put when it moves.
  const across = s.y * Math.cos(c.angle) - s.x * Math.sin(c.angle);
  const first = Math.floor((across - far) / period);
  const last = Math.ceil((across + far) / period);
  const shift = (s.time * c.drift) % 1;

  const straight = new Path2D();
  const bent: Path2D[] = [];
  for (let i = first; i <= last; i++) {
    const a = (i + shift) * period - across;
    const b = a + period * FILL;
    straight.rect(-far, a, far, b - a);
    if (a < -R) straight.rect(0, a, far, Math.min(b, -R) - a);
    if (b > R) straight.rect(0, Math.max(a, R), far, b - Math.max(a, R));
    const p = Math.max(a, -R);
    const q = Math.min(b, R);
    if (p >= q) continue;
    // Thin lens: a ray entering at height h leaves toward (focal, 0).
    const k = 1 - far / focal;
    const beam = new Path2D();
    beam.moveTo(0, p);
    beam.lineTo(far, p * k);
    beam.lineTo(far, q * k);
    beam.lineTo(0, q);
    bent.push(beam);
  }
  g.fillStyle = rgb(c.line, c.a);
  g.fill(straight);
  // Filled one by one, brighter: light gathers here and adds up where beams cross.
  g.fillStyle = rgb(c.focus, c.a * 1.6);
  bent.forEach((beam) => g.fill(beam));

  // The glass, rounder when its power rises.
  const w = R * BULGE * s.power;
  g.beginPath();
  g.moveTo(0, -R);
  g.quadraticCurveTo(w * 2, 0, 0, R);
  g.quadraticCurveTo(-w * 2, 0, 0, -R);
  g.fillStyle = rgb(c.line, c.a * 0.8);
  g.fill();
  g.strokeStyle = rgb(c.line, Math.min(1, c.a * 3));
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}
