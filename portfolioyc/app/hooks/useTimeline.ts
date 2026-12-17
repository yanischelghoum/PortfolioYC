'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { cl } from '@/lib/lens/math';
import { useLens, useLensTask } from '../components/lens/LensContext';

export type TimelineRefs = {
  stage: RefObject<HTMLDivElement | null>;
  ruler: RefObject<HTMLDivElement | null>;
  mark: RefObject<HTMLDivElement | null>;
  steps: RefObject<(HTMLElement | null)[]>;
  years: RefObject<(HTMLButtonElement | null)[]>;
};

/** Inline style of step `i` when the timeline sits at position `f`. */
export function stepStyle(i: number, f: number, visible: boolean) {
  const d = i - f;
  const a = Math.abs(d);
  if (a > 1.7) return { visibility: 'hidden' } as const;
  return {
    visibility: visible ? 'inherit' : 'hidden',
    transform: `translateX(${(d * 80).toFixed(2)}%) scale(${(1 + (d > 0 ? 0.2 : 0.24) * d).toFixed(3)})`,
    filter: a > 0.02 ? `blur(${Math.min(16, a * 13).toFixed(1)}px)` : '',
    opacity: cl(1.06 - a * 0.8).toFixed(3),
    zIndex: a < 0.5 ? '2' : '1',
    pointerEvents: a < 0.5 ? 'auto' : 'none',
  } as const;
}

/**
 * Horizontal timeline: the active step is sharp, its neighbours slide off
 * blurred. Drag the stage, scroll the wheel, click a year or use the arrow
 * keys on the ruler. Position `f` eases toward the target `ft`.
 */
export function useTimeline(count: number, refs: TimelineRefs) {
  const engine = useLens();
  const last = count - 1;
  const st = useRef({ f: last, ft: last, drag: null as null | { x: number; f: number }, lw: 0 });

  const setStep = useCallback(
    (n: number) => {
      st.current.ft = cl(n, 0, count - 1);
      engine.kick();
    },
    [engine, count],
  );

  useLensTask({
    begin(to) {
      if (to === 'path') st.current.f = st.current.ft = 0;
    },
    finish(to) {
      if (to === 'path') st.current.ft = last;
    },
    frame(ez) {
      const s = st.current;
      const tr = engine.tr;
      if (engine.cur !== 'path' && tr?.to !== 'path') return;
      // Entering: the steps run through to the latest one.
      if (tr?.to === 'path' && tr.t > 0.7) s.ft = last;
      s.f += (s.ft - s.f) * ez(s.drag ? 16 : 5);
      const visible = engine.cur === 'path' || !!tr;
      refs.steps.current.forEach((el, i) => {
        if (!el) return;
        Object.assign(el.style, stepStyle(i, s.f, visible));
        if (Math.abs(i - s.f) < 0.5) el.removeAttribute('aria-hidden');
        else el.setAttribute('aria-hidden', 'true');
      });
      const n = Math.round(cl(s.f, 0, last));
      refs.years.current.forEach((m, i) => {
        if (!m) return;
        if (i === n) m.setAttribute('aria-current', 'step');
        else m.removeAttribute('aria-current');
      });
      refs.mark.current?.style.setProperty('left', `${(((s.f + 0.5) / count) * 100).toFixed(2)}%`);
    },
  });

  useEffect(() => {
    const stage = refs.stage.current;
    const ruler = refs.ruler.current;
    if (!stage || !ruler) return;
    const s = st.current;
    const down = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('a,button')) return;
      s.drag = { x: e.clientX, f: s.ft };
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      s.ft = cl(s.drag.f - (e.clientX - s.drag.x) / (engine.W * 0.32), -0.3, count - 0.7);
      engine.kick();
    };
    const up = () => {
      if (!s.drag) return;
      s.drag = null;
      setStep(Math.round(s.ft));
    };
    const wheel = (e: WheelEvent) => {
      const sc = stage.closest('[data-scroll]');
      if (sc && sc.scrollHeight > sc.clientHeight + 4) return;
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const n = Math.round(s.ft) + Math.sign(d);
      if (n < 0 || n >= count || Math.abs(d) < 4) return;
      e.preventDefault();
      const now = performance.now();
      if (now - s.lw < 320) return;
      s.lw = now;
      setStep(n);
    };
    const key = (e: KeyboardEvent) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      setStep(Math.round(s.ft) + d);
      refs.years.current[Math.round(s.ft)]?.focus();
    };
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    ruler.addEventListener('keydown', key);
    return () => {
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      stage.removeEventListener('wheel', wheel);
      ruler.removeEventListener('keydown', key);
    };
  }, [engine, count, refs, setStep]);

  return { setStep };
}
