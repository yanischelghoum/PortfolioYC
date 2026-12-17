'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { LensEngine } from '@/lib/lens/engine';
import { pageFromPath, type PageKey } from '@/lib/lens/pages';
import HomeSection from '../../_sections/HomeSection';
import PathSection from '../../_sections/PathSection';
import ProjectsSection from '../../_sections/ProjectsSection';
import ContactSection from '../../_sections/ContactSection';
import Header from './Header';
import { LensContext, useLens } from './LensContext';

type View = { cur: PageKey; prev: PageKey | null };

const ORDER: PageKey[] = ['home', 'path', 'projects', 'contact', 'other'];
const LABELS: Record<PageKey, string> = { home: 'Home', path: 'Path', projects: 'Projects', contact: 'Contact', other: 'Page' };

/** Next view when the route goes from `cur` to `to`: with a transition, or a direct swap. */
function step(cur: PageKey, to: PageKey, reduce: boolean): View {
  const direct = reduce || cur === 'other' || to === 'other';
  return { cur: to, prev: direct ? null : cur };
}

/**
 * Persistent stage, rendered by the root layout: background canvas, header,
 * lens canvas and the page sections. During a transition both the outgoing
 * and the incoming sections stay mounted; the outgoing one is unmounted once
 * the engine reports the transition finished.
 */
export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const target = pageFromPath(pathname);
  const [engine] = useState(() => new LensEngine());
  const [first] = useState(target);
  const [view, setView] = useState<View>({ cur: target, prev: null });
  const [seen, setSeen] = useState(target);
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef(target);

  // Route changed: start a transition, unless one is running (it picks up
  // the latest route when it finishes).
  if (seen !== target) {
    setSeen(target);
    if (!view.prev && view.cur !== target) setView(step(view.cur, target, engine.reduce));
  }

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const bg = bgRef.current;
    const fx = fxRef.current;
    if (!root || !bg || !fx) return;
    engine.attach(root, bg, fx, first, () =>
      setView((v) => {
        const t = targetRef.current;
        return t !== v.cur ? step(v.cur, t, engine.reduce) : { cur: v.cur, prev: null };
      }),
    );
    return () => engine.detach();
  }, [engine, first]);

  useLayoutEffect(() => {
    if (view.prev) engine.begin(view.prev, view.cur);
    else engine.settle(view.cur);
  }, [engine, view]);

  const mounted = ORDER.filter((k) => k === view.cur || k === view.prev);

  return (
    <LensContext.Provider value={engine}>
      <div ref={rootRef} className="lens-root">
        <canvas ref={bgRef} className="lens-bg" aria-hidden="true" />
        <Header current={view.cur} />
        <canvas ref={fxRef} className="lens-fx" aria-hidden="true" />
        <main>
          {mounted.map((k) => (
            <PageFrame key={k} name={k} current={k === view.cur}>
              {k === 'home' && <HomeSection />}
              {k === 'path' && <PathSection />}
              {k === 'projects' && <ProjectsSection />}
              {k === 'contact' && <ContactSection />}
              {k === 'other' && children}
            </PageFrame>
          ))}
          {/* Known routes render nothing themselves; keep Next's segment mounted. */}
          {view.cur !== 'other' && <div hidden>{children}</div>}
        </main>
      </div>
    </LensContext.Provider>
  );
}

function PageFrame({ name, current, children }: { name: PageKey; current: boolean; children: ReactNode }) {
  const engine = useLens();
  const ref = useCallback((el: HTMLElement | null) => engine.setPage(name, el), [engine, name]);
  return (
    <section ref={ref} className="page" data-page={name} data-current={current ? '' : undefined} aria-label={LABELS[name]} inert={!current}>
      {children}
    </section>
  );
}
