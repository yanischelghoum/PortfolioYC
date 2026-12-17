'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { cl } from '@/lib/lens/math';
import { useLens, useLensTask } from '../components/lens/LensContext';

/**
 * A round preview of the hovered project that trails the pointer, leaning
 * into its motion. Only for a mouse or pen, and only over a closed row.
 */
export function useProjectPeek(peekRef: RefObject<HTMLDivElement | null>) {
  const engine = useLens();
  const index = useRef(-1);
  const k = useRef({ x: 0, y: 0, s: 0, r: 0 });

  useEffect(() => {
    const root = engine.root;
    if (!root) return;
    const move = (e: PointerEvent) => {
      const row = e.target instanceof Element ? e.target.closest('[data-row]') : null;
      index.current =
        row && row.getAttribute('aria-expanded') !== 'true' && e.pointerType !== 'touch' ? Number(row.getAttribute('data-row')) : -1;
    };
    const leave = () => {
      index.current = -1;
    };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
    };
  }, [engine]);

  useLensTask({
    frame(ez) {
      const peek = peekRef.current;
      if (!peek) return;
      const s = k.current;
      const p = engine.p;
      // Projects without a screenshot have an empty placeholder child: no preview.
      const on = engine.cur === 'projects' && !engine.tr && peek.children[index.current]?.tagName === 'IMG';
      if (on && s.s < 0.03) {
        s.x = p.tx;
        s.y = p.ty;
      }
      if (on)
        Array.from(peek.children).forEach((im, i) => {
          (im as HTMLElement).style.opacity = i === index.current ? '1' : '0';
        });
      const tx = cl(p.tx + 190, engine.W * 0.46, engine.W - 170);
      const ty = cl(p.ty, 190, engine.H - 160);
      const vx = tx - s.x;
      s.x += vx * ez(8);
      s.y += (ty - s.y) * ez(8);
      s.s += ((on ? 1 : 0) - s.s) * ez(9);
      s.r += (cl(vx * 0.05, -10, 10) - s.r) * ez(8);
      peek.style.opacity = s.s < 0.02 ? '0' : '1';
      peek.style.transform = `translate(${(s.x - 150).toFixed(1)}px,${(s.y - 150).toFixed(1)}px) scale(${s.s.toFixed(3)}) rotate(${s.r.toFixed(2)}deg)`;
    },
  });

  return {
    hide() {
      index.current = -1;
    },
  };
}
