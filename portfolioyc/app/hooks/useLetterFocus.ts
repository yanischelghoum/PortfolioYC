'use client';

import { useRef, type RefObject } from 'react';
import { useLens, useLensTask } from '../components/lens/LensContext';

type Letter = { el: HTMLElement; k: number; cx: number; cy: number; s: string; blur: string };

/**
 * Letters of the home title widen and thicken near the pointer (Archivo
 * variable axes wdth 100→122, wght 780→900). With no pointer, a slow wave
 * runs through them. During the first-load intro they come into focus.
 */
export function useLetterFocus(titleRef: RefObject<HTMLElement | null>) {
  const engine = useLens();
  const letters = useRef<Letter[]>([]);

  useLensTask({
    measure() {
      const h = titleRef.current;
      if (!h) return;
      const els = Array.from(h.querySelectorAll<HTMLElement>('[data-l]'));
      if (letters.current.length !== els.length || letters.current.some((l, i) => l.el !== els[i]))
        letters.current = els.map((el) => ({ el, k: 0, cx: 0, cy: 0, s: '', blur: '' }));
      letters.current.forEach((l) => {
        const b = engine.box(l.el);
        l.cx = b.x + b.w / 2;
        l.cy = b.y + b.h / 2;
      });
    },
    frame(ez) {
      const q = engine.introQ;
      const b = q === null ? 0 : 22 * (1 - q) * Math.abs(Math.cos(q * 4.712));
      const blur = q !== null && q < 1 && b > 0.3 ? `blur(${b.toFixed(1)}px)` : '';
      letters.current.forEach((l) => {
        if (l.blur !== blur) {
          l.blur = blur;
          l.el.style.filter = blur;
        }
      });

      if (engine.cur !== 'home' || engine.tr) return;
      const p = engine.p;
      const R = Math.min(engine.W, engine.H) * 0.2;
      const wave = ((engine.time * 5) % 46) - 4;
      letters.current.forEach((l, i) => {
        let k = 0;
        if (p.on) k = Math.exp(-(Math.pow(p.x - l.cx, 2) + Math.pow(p.y - l.cy, 2)) / (R * R));
        else if (!engine.reduce && q === null) k = 0.85 * Math.exp(-Math.pow(i - wave, 2) / 2.2);
        l.k += (k - l.k) * ez(9);
        const s = `"wdth" ${(100 + 22 * l.k).toFixed(1)}, "wght" ${Math.round(780 + 120 * l.k)}`;
        if (s !== l.s) {
          l.s = s;
          l.el.style.fontVariationSettings = s;
        }
      });
    },
  });
}
