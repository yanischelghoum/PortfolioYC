import { rgb } from './math';
import type { PageLook } from './pages';

export type Ripple = { x: number; y: number; a: number; t: number };

export type FieldState = {
  W: number;
  H: number;
  time: number;
  count: number;
  /** Smoothed pointer and how present it is (0..1). */
  px: number;
  py: number;
  pres: number;
  ripples: readonly Ripple[];
};

/**
 * The background: a ribbon of strands that parts around the pointer and
 * carries ripples outward from clicks. `mag` zooms the whole ribbon around
 * (mx, my), used inside the transition lens.
 */
export function drawField(g: CanvasRenderingContext2D, c: PageLook, s: FieldState, mag: number, mx: number, my: number) {
  const { W, H, time: t, ripples: rip } = s;
  const N = W < 760 ? Math.round(s.count * 0.6) : s.count;
  const st = Math.max(16, W / 84);
  const P = 42 * s.pres;
  const S2 = 2 * 140 * 140;
  g.save();
  if (mag !== 1) {
    g.translate(mx, my);
    g.scale(mag, mag);
    g.translate(-mx, -my);
  }
  g.lineWidth = 1.2;
  const X: number[] = [];
  const C: number[] = [];
  const Z: number[] = [];
  for (let x = -st; x <= W + st; x += st) {
    const u = x / W;
    X.push(x);
    C.push(H * (c.cy + c.amp * Math.sin(u * c.f + c.ph + t * 0.16) + 0.045 * Math.sin(u * 7.4 - t * 0.31)));
    Z.push(H * c.sp * 1.5 * (0.22 + 0.78 * Math.cos(u * c.tw + t * 0.12 + c.ph2)));
  }
  for (let i = 0; i < N; i++) {
    const sp = i / (N - 1) - 0.5;
    const e = Math.abs(sp) * 2;
    g.strokeStyle = rgb(c.line, c.a * (0.22 + 0.78 * e * e));
    g.beginPath();
    for (let j = 0; j < X.length; j++) {
      let x = X[j];
      let y = C[j] + sp * Z[j] + 13 * Math.sin(sp * 10 + (x / W) * 6 + t * 0.55);
      if (P > 0.5) {
        const dx = x - s.px;
        const dy = y - s.py;
        const q = dx * dx + dy * dy;
        if (q < 160000) {
          const k = (P * Math.exp(-q / S2)) / (Math.sqrt(q) + 14);
          x += dx * k;
          y += dy * k;
        }
      }
      for (let n = 0; n < rip.length; n++) {
        const r = rip[n];
        const a = t - r.t;
        if (a < 0 || a > 3) continue;
        const d = Math.hypot(x - r.x, y - r.y) - a * 560;
        if (d > 180 || d < -180) continue;
        y += r.a * Math.exp((-d * d) / 5200 - a * 1.5) * Math.sin(d * 0.045);
      }
      if (j) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}
