'use client';

import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { LensEngine, LensTask } from '@/lib/lens/engine';

export const LensContext = createContext<LensEngine | null>(null);

export function useLens(): LensEngine {
  const engine = useContext(LensContext);
  if (!engine) throw new Error('useLens must be used inside <Shell>.');
  return engine;
}

/**
 * Plugs a task into the engine loop for as long as the component is mounted.
 * The latest `task` is always used, without re-registering on each render.
 * Registration is a layout effect so that a page mounting as the incoming
 * side of a transition is registered before the Shell calls `begin`.
 */
export function useLensTask(task: LensTask) {
  const engine = useLens();
  const ref = useRef(task);
  useLayoutEffect(() => {
    ref.current = task;
  });
  useLayoutEffect(
    () =>
      engine.addTask({
        frame: (ez, dt) => ref.current.frame?.(ez, dt),
        measure: () => ref.current.measure?.(),
        begin: (to) => ref.current.begin?.(to),
        finish: (to) => ref.current.finish?.(to),
      }),
    [engine],
  );
}
