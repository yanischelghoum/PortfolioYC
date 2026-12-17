import { GRID } from './grid';
import { cl, type Box } from './math';
import type { RGB } from './pages';

/** Glints on the inside of a lens rim. */
export function sheen(x: CanvasRenderingContext2D, cx: number, cy: number, R: number, w: number, tint: string) {
  x.lineCap = 'round';
  x.lineWidth = w;
  x.strokeStyle = tint;
  x.beginPath();
  x.arc(cx, cy, R - w * 1.6, 3.5, 4.5);
  x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.9)';
  x.beginPath();
  x.arc(cx, cy, R - w * 1.6, 4.62, 4.78);
  x.stroke();
  x.strokeStyle = tint;
  x.beginPath();
  x.arc(cx, cy, R - w * 1.6, 0.5, 0.95);
  x.stroke();
  x.lineCap = 'butt';
}

/** The graduated rim of the transition lens, with its index notch. */
export function drawGraduatedRim(
  x: CanvasRenderingContext2D,
  o: { cx: number; cy: number; R: number; q: number; alpha: number; ink: string; tint: string },
) {
  const { cx, cy, R, ink } = o;
  const rot = (1 - o.q) * 2.1 + 0.22 * Math.cos(o.q * 4.712);
  x.globalAlpha = o.alpha;
  x.strokeStyle = ink;
  x.lineWidth = 2;
  x.beginPath();
  x.arc(cx, cy, R + 1, 0, 7);
  x.stroke();
  x.lineWidth = 1.5;
  x.beginPath();
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2 + rot;
    const l = i % 8 === 0 ? 22 : i % 4 === 0 ? 14 : 8;
    const c = Math.cos(t);
    const s = Math.sin(t);
    x.moveTo(cx + c * (R + 12), cy + s * (R + 12));
    x.lineTo(cx + c * (R + 12 + l), cy + s * (R + 12 + l));
  }
  x.stroke();
  x.fillStyle = ink;
  x.beginPath();
  x.moveTo(cx, cy - R - 40);
  x.lineTo(cx - 7, cy - R - 53);
  x.lineTo(cx + 7, cy - R - 53);
  x.fill();
  sheen(x, cx, cy, R, 5, o.tint);
  x.globalAlpha = 1;
}

const SHADES = ['.', ':', '-', ';', '=', '+', '<', '{', '#', '@'];
const GLITCH = '01{}<>/;';

/**
 * Inside the cursor lens, the portrait redrawn as characters: GRID lays an
 * N x N map over the photo box `b`, magnified 1.28x around the lens centre.
 */
export function drawCodeView(
  x: CanvasRenderingContext2D,
  o: { cx: number; cy: number; r: number; b: Box; alpha: number; time: number; acc: RGB },
) {
  const { cx, cy, r, b, acc: A } = o;
  const G = GRID;
  const N = G.length;
  const cw = b.w / N;
  const M = 1.28;
  const sz = cw * M;
  x.save();
  x.globalAlpha = cl(o.alpha);
  x.beginPath();
  x.arc(cx, cy, r, 0, 7);
  x.clip();
  x.fillStyle = '#101418';
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
  x.font = `700 ${(sz * 1.36).toFixed(1)}px ui-monospace, Menlo, Consolas, monospace`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const q = r / M;
  const c0 = Math.max(0, Math.floor((cx - q - b.x) / cw));
  const c1 = Math.min(N - 1, Math.ceil((cx + q - b.x) / cw));
  const r0 = Math.max(0, Math.floor((cy - q - b.y) / cw));
  const r1 = Math.min(N - 1, Math.ceil((cy + q - b.y) / cw));
  const tk = Math.floor(o.time * 7);
  for (let i = r0; i <= r1; i++)
    for (let j = c0; j <= c1; j++) {
      const ch = G[i][j];
      if (ch === '.') continue;
      const v = +ch;
      const h = (i * 73 + j * 151 + (tk + i * 3) * 17 + j * tk) % 97;
      const m = v / 9;
      x.fillStyle = `rgb(${Math.round(60 + (A[0] + 40 - 60) * m)},${Math.round(84 + (A[1] + 20 - 84) * m)},${Math.round(104 + (A[2] + 30 - 104) * m)})`;
      x.fillText(
        h < 5 ? GLITCH[(i + j + tk) % GLITCH.length] : SHADES[v],
        cx + (b.x + (j + 0.5) * cw - cx) * M,
        cy + (b.y + (i + 0.5) * cw - cy) * M,
      );
    }
  x.restore();
}
