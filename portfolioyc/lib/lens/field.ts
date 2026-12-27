import { cl, inOut, rgb, type Box } from './math';
import type { PageLook } from './pages';

export type Ripple = { x: number; y: number; a: number; t: number };

/**
 * One letter of the chart. `turn` is the direction it opens to, in quarter
 * turns; `show` fades to 0 while text (`hid`) sits over it.
 */
type Letter = { x: number; y: number; size: number; turn: number; angle: number; speed: number; hid: boolean; show: number };

export type FieldState = {
  time: number;
  dt: number;
  /** Motion is reduced: letters are placed at once and never turn. */
  still: boolean;
  /** The point every letter looks at. */
  fx: number;
  fy: number;
  /** How present the pointer is (0..1): it brings out the letters around it. */
  pres: number;
  ripples: readonly Ripple[];
};

/** Each line of an ETDRS eye chart is 10^-0.1 the size of the previous one. */
const RATIO = Math.pow(10, -0.1);
const SMALLEST = 9;
/** Clear space kept around text, in px. */
const MARGIN = 10;
const QUARTER = Math.PI / 2;
/** Opacity steps: letters sharing one are filled together. */
const LEVELS = 16;
/** Ripple front speed (px/s) and the width over which a letter spins. */
const FRONT = 560;
const SPIN = 300;

/** The tumbling E on its 5 × 5 grid, centred, opening to the right. */
const E = [
  [-2.5, -2.5], [2.5, -2.5], [2.5, -1.5], [-1.5, -1.5], [-1.5, -0.5], [2.5, -0.5],
  [2.5, 0.5], [-1.5, 0.5], [-1.5, 1.5], [2.5, 1.5], [2.5, 2.5], [-2.5, 2.5],
] as const;

/**
 * The background of one page: an optician's "tumbling E" chart. Every letter
 * turns, a quarter at a time, to open toward the point being looked at, and
 * clicks send a wave of full spins outward. Letters fade out behind text.
 */
export class EyeChart {
  private letters: Letter[] = [];
  private W = 0;
  private H = 0;

  constructor(private look: PageLook) {}

  private layout(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.letters = [];
    const { top, flip } = this.look;
    // As on the real chart, letters are one letter apart and lines are
    // separated by the height of the line below.
    let size = Math.min(H * top, W * 0.3);
    let y = size * 0.75;
    while (y - size / 2 < H) {
      const n = Math.ceil(W / (size * 4) + 0.5);
      for (let i = -n; i <= n; i++) {
        this.letters.push({ x: W / 2 + i * size * 2, y: flip ? H - y : y, size, turn: NaN, angle: 0, speed: 0, hid: false, show: 0 });
      }
      const next = Math.max(SMALLEST, size * RATIO);
      y += size / 2 + next * 1.5;
      size = next;
    }
  }

  /** Makes the letters covered by text step aside. */
  avoid(text: readonly Box[]) {
    for (const l of this.letters) {
      const m = l.size / 2 + MARGIN;
      l.hid = text.some((b) => l.x + m > b.x && l.x - m < b.x + b.w && l.y + m > b.y && l.y - m < b.y + b.h);
    }
  }

  /** Points each letter toward the focus and advances its rotation. */
  private step(l: Letter, s: FieldState) {
    l.show = s.still ? +!l.hid : l.show + (+!l.hid - l.show) * (1 - Math.exp(-s.dt * 7));
    const toward = Math.atan2(s.fy - l.y, s.fx - l.x) / QUARTER;
    if (Number.isNaN(l.turn)) {
      l.turn = Math.round(toward);
      l.angle = l.turn;
      return;
    }
    if (s.still) return;
    // Shortest way round, with some slack so letters on a diagonal do not flicker.
    const off = toward - l.turn - 4 * Math.round((toward - l.turn) / 4);
    if (Math.abs(off) > 0.58) l.turn += Math.round(off);
    // A light spring: the letter clicks into place with a hint of overshoot.
    l.speed += ((l.turn - l.angle) * 130 - l.speed * 16) * s.dt;
    l.angle += l.speed * s.dt;
  }

  /** `mag` zooms the chart around (mx, my), used inside the transition lens. */
  draw(g: CanvasRenderingContext2D, W: number, H: number, s: FieldState, mag: number, mx: number, my: number) {
    if (W !== this.W || H !== this.H) this.layout(W, H);
    const c = this.look;
    const levels: (Path2D | undefined)[] = [];
    for (const l of this.letters) {
      this.step(l, s);
      if (l.show < 0.02) continue;
      let angle = l.angle * QUARTER;
      let lit = s.pres * Math.exp(-((l.x - s.fx) ** 2 + (l.y - s.fy) ** 2) / 45000);
      for (const r of s.ripples) {
        const d = Math.hypot(l.x - r.x, l.y - r.y);
        const reach = r.a * 16;
        if (d > reach) continue;
        const k = cl(((s.time - r.t) * FRONT - d) / SPIN);
        if (k <= 0 || k >= 1) continue;
        angle += inOut(k) * Math.PI * 2;
        lit = Math.max(lit, Math.sin(k * Math.PI) * (1 - d / reach));
      }
      const x = mx + (l.x - mx) * mag;
      const y = my + (l.y - my) * mag;
      const u = (l.size * mag) / 5;
      if (x < -u * 4 || x > W + u * 4 || y < -u * 4 || y > H + u * 4) continue;
      const cos = Math.cos(angle) * u;
      const sin = Math.sin(angle) * u;
      const alpha = (c.a + (c.lit - c.a) * cl(lit)) * l.show;
      const path = (levels[Math.ceil((alpha / c.lit) * LEVELS)] ??= new Path2D());
      E.forEach(([a, b], i) => {
        const px = x + a * cos - b * sin;
        const py = y + a * sin + b * cos;
        if (i) path.lineTo(px, py);
        else path.moveTo(px, py);
      });
      path.closePath();
    }
    levels.forEach((path, i) => {
      if (!path) return;
      g.fillStyle = rgb(c.line, (c.lit * i) / LEVELS);
      g.fill(path);
    });
  }
}
