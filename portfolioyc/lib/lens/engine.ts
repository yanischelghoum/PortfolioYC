import { EyeChart, type FieldState, type Ripple } from './field';
import { GRID } from './grid';
import { back, cl, inOut, out, rgb, seg, type Box } from './math';
import { drawCodeView, drawGraduatedRim, sheen } from './overlay';
import { ACCENT, ACCENT_RGB, PAGES, SPEED, type PageKey } from './pages';

/** Eases a value toward its target at rate k (instant when motion is reduced). */
export type Ease = (k: number) => number;

/** Per-page behaviour plugged into the engine's loop and lifecycle. */
export type LensTask = {
  frame?: (ez: Ease, dt: number) => void;
  measure?: () => void;
  begin?: (to: PageKey) => void;
  finish?: (to: PageKey) => void;
};

type Pointer = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  r: number;
  tr: number;
  on: boolean;
  pres: number;
  code: number;
  hit: boolean;
  field: boolean;
  ph: Box | null;
};

export type Transition = {
  from: PageKey;
  to: PageKey;
  x0: number;
  y0: number;
  t: number;
  el: HTMLElement;
  fromEl: HTMLElement;
  title: HTMLElement;
  b: Box;
  R1: number;
  s1: number;
  Rm: number;
  ins: HTMLElement[];
  cx: number;
  cy: number;
  r: number;
  p: number;
  ex: number;
  q: number;
};

/**
 * Drives the background eye chart, the cursor lens and the page transition.
 * All animated values live here, outside React state; React only tells the
 * engine which page elements exist and when the route changed.
 *
 * Transition timeline, p from 0 to 1.3 (1.55 s at speed 1):
 *   0 → .34    a lens opens where the user clicked and slides to the centre
 *   .10 → .56  the next page's title comes into focus inside it
 *   .58 → 1    the lens opens wide, the title flies to its place
 *   .72 → 1.3  the content arrives
 */
export class LensEngine {
  root: HTMLElement | null = null;
  W = 1;
  H = 1;
  time = 6;
  reduce = false;
  cur: PageKey = 'home';
  tr: Transition | null = null;
  /** Intro progress 0..1 on first load, null once done. */
  introQ: number | null = null;
  p: Pointer = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, on: false, pres: 0, code: 0, hit: false, field: false, ph: null };

  private ready = false;
  private bg: HTMLCanvasElement | null = null;
  private fx: HTMLCanvasElement | null = null;
  private g: CanvasRenderingContext2D | null = null;
  private x: CanvasRenderingContext2D | null = null;
  private ox = 0;
  private oy = 0;
  private d = 1;
  private raf = 0;
  private last = 0;
  private rip: Ripple[] = [];
  private charts = new Map<PageKey, EyeChart>();
  /** The point the chart looks at: the pointer, or a slow drift without one. */
  private look = { x: NaN, y: NaN };
  private textAt = -1;
  private pages = new Map<PageKey, HTMLElement>();
  private portrait: HTMLElement | null = null;
  private navs: HTMLElement[] = [];
  private navC = new WeakMap<HTMLElement, [number, number]>();
  private mag: HTMLElement | null = null;
  private magBox = new WeakMap<HTMLElement, Box>();
  private intro: { t: number; els: HTMLElement[] } | null = null;
  private origin0: { x: number; y: number } | null = null;
  private tasks = new Set<LensTask>();
  private off: (() => void)[] = [];
  /** Called once a transition has finished. */
  private onFinish: ((to: PageKey) => void) | null = null;

  /* ---------- wiring ---------- */

  attach(root: HTMLElement, bg: HTMLCanvasElement, fx: HTMLCanvasElement, cur: PageKey, onFinish: (to: PageKey) => void) {
    if (this.ready) this.detach();
    this.root = root;
    this.onFinish = onFinish;
    this.bg = bg;
    this.fx = fx;
    this.g = bg.getContext('2d');
    this.x = fx.getContext('2d');
    if (!this.g || !this.x) return;
    this.cur = cur;
    this.ready = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduce = mq.matches;

    const on = <E extends Event>(t: EventTarget, type: string, f: (e: E) => void, o?: AddEventListenerOptions) => {
      t.addEventListener(type, f as EventListener, o);
      this.off.push(() => t.removeEventListener(type, f as EventListener, o));
    };
    on(window, 'resize', () => {
      this.size();
      this.kick();
    });
    on<MediaQueryListEvent>(mq, 'change', () => {
      this.reduce = mq.matches;
      if (this.tr && this.reduce) this.finish();
      this.kick();
    });
    on(root, 'scroll', () => this.kick(), { capture: true, passive: true });
    on<PointerEvent>(root, 'pointermove', (e) => this.move(e));
    on(root, 'pointerleave', () => {
      this.p.on = false;
      this.unmag();
      this.kick();
    });
    on<MouseEvent>(root, 'click', (e) => {
      if (e.target instanceof Element && e.target.closest('[data-go]')) return;
      const { x, y } = this.local(e);
      this.ripple(x, y, 30);
      this.kick();
    });

    this.show(cur);
    this.size();
    document.fonts?.ready.then(() => {
      if (this.ready) {
        this.size();
        this.kick();
      }
    });
    if (!this.reduce) {
      const el = this.pages.get(cur);
      this.intro = { t: 0, els: el ? Array.from(el.querySelectorAll<HTMLElement>('[data-in]')) : [] };
      this.introQ = 0;
      this.setIns(this.intro.els, 0);
    }
    // The pre-hydration class hid [data-in] to avoid a flash; inline styles take over now.
    document.documentElement.classList.remove('lens-intro');
    this.kick();
  }

  detach() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.off.forEach((f) => f());
    this.off = [];
    this.ready = false;
    this.onFinish = null;
    this.tr = null;
    this.intro = null;
    this.introQ = null;
  }

  setPage(key: PageKey, el: HTMLElement | null) {
    if (el) this.pages.set(key, el);
    else if (this.pages.get(key)) this.pages.delete(key);
  }

  setPortrait(el: HTMLElement | null) {
    this.portrait = el;
  }

  addTask(task: LensTask) {
    this.tasks.add(task);
    if (this.ready) {
      task.measure?.();
      this.kick();
    }
    return () => {
      this.tasks.delete(task);
    };
  }

  /* ---------- geometry ---------- */

  private origin() {
    if (!this.root) return;
    const r = this.root.getBoundingClientRect();
    this.ox = r.left;
    this.oy = r.top;
  }

  local(e: { clientX: number; clientY: number }) {
    this.origin();
    return { x: e.clientX - this.ox, y: e.clientY - this.oy };
  }

  box(el: Element): Box {
    const r = el.getBoundingClientRect();
    return { x: r.left - this.ox, y: r.top - this.oy, w: r.width, h: r.height };
  }

  private size() {
    if (!this.root || !this.bg || !this.fx) return;
    const r = this.root.getBoundingClientRect();
    this.W = Math.max(1, this.root.clientWidth);
    this.H = Math.max(1, this.root.clientHeight);
    this.ox = r.left;
    this.oy = r.top;
    this.d = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const c of [this.bg, this.fx]) {
      c.width = Math.round(this.W * this.d);
      c.height = Math.round(this.H * this.d);
    }
    this.measure();
  }

  measure() {
    if (this.tr || !this.root) return;
    this.origin();
    this.navs = Array.from(this.root.querySelectorAll<HTMLElement>('[data-nav]'));
    this.navs.forEach((n) => {
      const b = this.box(n);
      this.navC.set(n, [b.x + b.w / 2, b.y + b.h / 2]);
    });
    this.tasks.forEach((t) => t.measure?.());
  }

  /* ---------- page state ---------- */

  /** Settles on one page: clears every transition style and colours the header. */
  show(name: PageKey) {
    this.pages.forEach((el) => {
      const s = el.style;
      s.visibility = '';
      s.zIndex = '';
      s.clipPath = '';
      s.transform = '';
    });
    if (this.root) this.navs = Array.from(this.root.querySelectorAll<HTMLElement>('[data-nav]'));
    this.navs.forEach((n) => {
      n.style.color = PAGES[name].ink;
    });
  }

  /** Called by React once the page `name` is the only one mounted. */
  settle(name: PageKey) {
    if (!this.ready || this.tr) return;
    this.cur = name;
    this.show(name);
    this.measure();
    this.kick();
  }

  /* ---------- pointer ---------- */

  private move(e: PointerEvent) {
    const p = this.p;
    const { x, y } = this.local(e);
    if (!p.on) {
      if (p.pres < 0.05 && !this.idle()) {
        p.x = x;
        p.y = y;
      }
      p.on = true;
    }
    p.tx = x;
    p.ty = y;
    const t = e.target instanceof Element ? e.target : null;
    p.hit = !!t?.closest('a,button');
    p.field = !!t?.closest('input,textarea');
    const mg = t?.closest<HTMLElement>('[data-mag]') ?? null;
    if (mg !== this.mag) this.unmag();
    if (mg && !this.reduce) {
      this.mag = mg;
      let b = this.magBox.get(mg);
      if (!b) {
        b = this.box(mg);
        this.magBox.set(mg, b);
      }
      mg.style.transform = `translate(${((x - b.x - b.w / 2) * 0.22).toFixed(1)}px,${((y - b.y - b.h / 2) * 0.32).toFixed(1)}px)`;
    }
    this.kick();
  }

  private unmag() {
    if (this.mag) {
      this.mag.style.transform = '';
      this.magBox.delete(this.mag);
      this.mag = null;
    }
  }

  private idle() {
    return this.cur === 'home' && !this.p.on;
  }

  ripple(x: number, y: number, a: number) {
    if (this.reduce) return;
    this.rip.push({ x, y, a, t: this.time });
    if (this.rip.length > 7) this.rip.shift();
    this.kick();
  }

  /** Ripple at the end of the text typed in a field. */
  typed(field: HTMLInputElement | HTMLTextAreaElement) {
    this.origin();
    const b = this.box(field);
    const n = Math.min(1, (field.value.length * 9) / Math.max(1, b.w));
    this.ripple(b.x + n * b.w, b.y + b.h, 22);
  }

  /** Three staggered ripples from the centre of `el`. */
  burst(el: Element) {
    if (this.reduce) return;
    this.origin();
    const b = this.box(el);
    [0, 0.18, 0.36].forEach((d, i) => {
      this.rip.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, a: 70 - i * 18, t: this.time + d });
    });
    this.kick();
  }

  /**
   * Records where a navigation started. Keyboard activation (detail 0) uses
   * the centre of the link. Returns true if the link points to the current page.
   */
  aim(e: { clientX: number; clientY: number; detail: number; currentTarget: Element }, same: boolean) {
    this.origin();
    const b = this.box(e.currentTarget);
    const o = e.detail === 0 ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : this.local(e);
    if (same) this.ripple(o.x, o.y, 40);
    else this.origin0 = o;
  }

  /* ---------- transition ---------- */

  begin(from: PageKey, to: PageKey) {
    if (!this.ready) return;
    if (this.tr) this.finish();
    const el = this.pages.get(to);
    const fromEl = this.pages.get(from);
    const title = el?.querySelector<HTMLElement>('[data-title]');
    const o = this.origin0 ?? { x: this.p.on ? this.p.tx : this.W / 2, y: this.p.on ? this.p.ty : 48 };
    this.origin0 = null;
    if (this.intro) {
      this.setIns(this.intro.els, 2);
      this.intro = null;
      this.introQ = null;
    }
    if (!el || !fromEl || !title || this.reduce) {
      this.settle(to);
      return;
    }
    this.ripple(o.x, o.y, 46);
    this.measure();
    const sc = el.querySelector('[data-scroll]');
    if (sc) sc.scrollTop = 0;
    title.style.transform = '';
    const b = this.box(title);
    el.style.visibility = 'visible';
    el.style.zIndex = '2';
    fromEl.style.visibility = 'visible';
    fromEl.style.zIndex = '1';
    const R1 = Math.min(this.W, this.H) * 0.35;
    this.tr = {
      from,
      to,
      x0: o.x,
      y0: o.y,
      t: 0,
      el,
      fromEl,
      title,
      b,
      R1,
      s1: Math.min(1.5, (R1 * 1.62) / b.w),
      Rm: Math.hypot(this.W / 2, this.H / 2) + 30,
      ins: Array.from(el.querySelectorAll<HTMLElement>('[data-in]')),
      cx: 0,
      cy: 0,
      r: 0,
      p: 0,
      ex: 0,
      q: 0,
    };
    this.unmag();
    this.tasks.forEach((t) => t.begin?.(to));
    this.pose(0);
    this.kick();
  }

  /** Staggered rise-in of the [data-in] blocks; q from 0 to 1+ */
  private setIns(els: HTMLElement[], q: number) {
    els.forEach((n, i) => {
      const k = out(cl(q * (1 + els.length * 0.16) - i * 0.16));
      if (k >= 1) {
        n.style.opacity = '';
        n.style.transform = '';
        return;
      }
      n.style.opacity = k.toFixed(3);
      n.style.transform = `translateY(${((1 - k) * 46).toFixed(1)}px)`;
    });
  }

  private pose(p: number) {
    const T = this.tr;
    if (!T) return;
    const { W, H } = this;
    const m = inOut(seg(p, 0.02, 0.4));
    const ex = inOut(seg(p, 0.56, 1));
    T.cx = T.x0 + (W / 2 - T.x0) * m;
    T.cy = T.y0 + (H / 2 - T.y0) * m - Math.sin(m * Math.PI) * H * 0.04;
    const r1 = T.R1 * cl(back(seg(p, 0, 0.36)), 0, 2) * (1 - 0.06 * Math.sin(seg(p, 0.36, 0.6) * Math.PI));
    T.r = Math.max(0, r1 + (T.Rm - T.R1) * ex);
    T.p = p;
    T.ex = ex;
    const c = `${T.cx.toFixed(1)}px ${T.cy.toFixed(1)}px`;
    T.el.style.clipPath = p >= 1 ? 'none' : `circle(${T.r.toFixed(1)}px at ${c})`;
    // The outgoing page is cut by the same circle, as a hole: a page-sized
    // rectangle minus the circle (even-odd). A geometric clip is far cheaper
    // to repaint every frame than the radial-gradient mask it replaces.
    const r = T.r.toFixed(1);
    const d = (T.r * 2).toFixed(1);
    T.fromEl.style.clipPath =
      `path(evenodd, 'M-1 -1H${W + 1}V${H + 1}H-1Z` +
      `M${(T.cx - T.r).toFixed(1)} ${T.cy.toFixed(1)}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0Z')`;
    const q = seg(p, 0.08, 0.54);
    T.q = q;
    const blur = p < 0.54 ? 24 * (1 - q) * Math.abs(Math.cos(q * 4.712)) : 0;
    const b = T.b;
    const s = T.s1 * (1 + 0.1 * (1 - q));
    const tx = (T.cx - b.x - b.w / 2) * (1 - ex);
    const ty = (T.cy - b.y - b.h / 2) * (1 - ex);
    const sc = s + (1 - s) * ex;
    T.title.style.transformOrigin = '50% 50%';
    T.title.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    T.title.style.filter = blur > 0.25 ? `blur(${(blur / Math.max(0.5, sc)).toFixed(1)}px)` : '';
    this.setIns(T.ins, seg(p, 0.74, 1.3));
    const A = PAGES[T.from].ink;
    const B = PAGES[T.to].ink;
    this.navs.forEach((n) => {
      const nc = this.navC.get(n);
      n.style.color = nc && Math.hypot(nc[0] - T.cx, nc[1] - T.cy) < T.r ? B : A;
    });
  }

  private finish() {
    const T = this.tr;
    if (!T) return;
    T.title.style.transform = '';
    T.title.style.filter = '';
    this.setIns(T.ins, 2);
    this.tr = null;
    this.cur = T.to;
    this.show(T.to);
    this.measure();
    this.tasks.forEach((t) => t.finish?.(T.to));
    this.onFinish?.(T.to);
  }

  /* ---------- loop ---------- */

  kick() {
    if (!this.raf && this.ready) {
      this.last = 0;
      this.raf = requestAnimationFrame((t) => this.frame(t));
    }
  }

  private frame(now: number) {
    this.raf = 0;
    if (!this.ready) return;
    const still = this.reduce;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    if (!still) this.time += dt;
    const ez: Ease = (k) => (still ? 1 : 1 - Math.exp(-dt * k));

    if (this.intro) {
      this.intro.t += dt;
      const q = cl(this.intro.t / 1.5);
      this.introQ = q;
      this.setIns(this.intro.els, seg(q, 0.25, 1));
      if (q >= 1) {
        this.intro = null;
        this.introQ = null;
      }
    }
    if (this.tr) {
      this.tr.t += (dt * SPEED) / 1.55;
      this.pose(Math.min(1.3, this.tr.t));
      if (this.tr.t >= 1.3) this.finish();
    }
    this.pointer(ez);
    this.tasks.forEach((t) => t.frame?.(ez, dt));
    this.paint(ez, dt);
    this.lens();
    if (!still) this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private pointer(ez: Ease) {
    const p = this.p;
    const U = Math.min(this.W, this.H);
    const ph = this.cur === 'home' && this.portrait && !this.tr ? this.box(this.portrait) : null;
    let code = false;
    if (ph && !p.on) {
      // No pointer: the lens wanders over the face on its own.
      const t = this.time;
      p.tx = ph.x + ph.w * (0.47 + (this.reduce ? 0.11 : Math.sin(t * 0.62) * 0.1));
      p.ty = ph.y + ph.h * (0.28 + (this.reduce ? 0.02 : Math.sin(t * 0.93 + 1) * 0.1));
      code = true;
    } else if (ph) {
      const N = GRID.length;
      const c = Math.floor(((p.tx - ph.x) / ph.w) * N);
      const r = Math.floor(((p.ty - ph.y) / ph.h) * N);
      code = !p.hit && r >= 0 && r < N && c >= 0 && c < N && GRID[r][c] !== '.';
    }
    p.ph = ph;
    p.tr = this.tr || p.field ? 0 : code ? U * 0.135 : !p.on ? 0 : p.hit ? 30 : 12;
    p.x += (p.tx - p.x) * ez(code && !p.on ? 4 : 13);
    p.y += (p.ty - p.y) * ez(code && !p.on ? 4 : 13);
    p.r += (p.tr - p.r) * ez(9);
    p.code += ((code ? 1 : 0) - p.code) * ez(10);
    p.pres += ((p.on || code ? 1 : 0) - p.pres) * ez(5);
  }

  private chart(key: PageKey) {
    let c = this.charts.get(key);
    if (!c) this.charts.set(key, (c = new EyeChart(PAGES[key])));
    return c;
  }

  /** Boxes of every visible line of text, button and form field in the header and on a page. */
  private textBoxes(key: PageKey): Box[] {
    const boxes: Box[] = [];
    const range = document.createRange();
    for (const el of [this.root?.querySelector('header'), this.pages.get(key) ?? this.root?.querySelector('main')]) {
      if (!el) continue;
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const parent = n.parentElement;
        if (!parent || !n.nodeValue?.trim() || !parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        // A folded project keeps its size but shows nothing.
        if (parent.closest('.pan:not([data-open])')) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) boxes.push({ x: r.left - this.ox, y: r.top - this.oy, w: r.width, h: r.height });
      }
      el.querySelectorAll('button:not(.row), .btn, .ticks, .socials a, input, textarea').forEach((f) => boxes.push(this.box(f)));
    }
    return boxes;
  }

  private paint(ez: Ease, dt: number) {
    const g = this.g;
    if (!g) return;
    const { W, H } = this;
    const T = this.tr;
    const A = PAGES[T ? T.from : this.cur];
    this.rip = this.rip.filter((r) => this.time - r.t < 3);
    const p = this.p;
    const follow = !this.reduce && (p.on || p.ph);
    const lx = follow ? p.x : W * (0.5 + (this.reduce ? 0 : 0.36 * Math.sin(this.time * 0.23)));
    const ly = follow ? p.y : H * (0.45 + (this.reduce ? 0 : 0.3 * Math.sin(this.time * 0.31)));
    const L = this.look;
    if (Number.isNaN(L.x)) Object.assign(L, { x: lx, y: ly });
    L.x += (lx - L.x) * ez(8);
    L.y += (ly - L.y) * ez(8);
    // Text moves with scrolling, unfolding rows and transitions: look again a few times a second.
    if (this.reduce || this.time - this.textAt > 0.15) {
      this.textAt = this.time;
      for (const key of T ? [T.from, T.to] : [this.cur]) this.chart(key).avoid(this.textBoxes(key));
    }
    const s: FieldState = { time: this.time, dt, still: this.reduce, fx: L.x, fy: L.y, pres: this.reduce ? 0 : p.pres, ripples: this.rip };
    g.setTransform(this.d, 0, 0, this.d, 0, 0);
    g.fillStyle = rgb(A.bg);
    g.fillRect(0, 0, W, H);
    if (!T || T.ex < 0.98) this.chart(T ? T.from : this.cur).draw(g, W, H, s, 1, 0, 0);
    if (T && T.r > 0) {
      const B = PAGES[T.to];
      g.save();
      g.beginPath();
      g.arc(T.cx, T.cy, T.r, 0, 7);
      g.clip();
      g.fillStyle = rgb(B.bg);
      g.fillRect(0, 0, W, H);
      this.chart(T.to).draw(g, W, H, s, 1 + 0.7 * (1 - T.ex), T.cx, T.cy);
      g.restore();
    }
  }

  private lens() {
    const x = this.x;
    if (!x) return;
    const p = this.p;
    const T = this.tr;
    x.setTransform(this.d, 0, 0, this.d, 0, 0);
    x.clearRect(0, 0, this.W, this.H);
    if (T) {
      const alpha = 1 - seg(T.p, 0.62, 0.86);
      if (alpha <= 0 || T.r < 2) return;
      drawGraduatedRim(x, { cx: T.cx, cy: T.cy, R: T.r, q: T.q, alpha, ink: PAGES[T.from].ink, tint: ACCENT });
      return;
    }
    const r = p.r;
    if (r < 1.5 || p.pres < 0.05) return;
    if (p.code > 0.05 && p.ph) drawCodeView(x, { cx: p.x, cy: p.y, r, b: p.ph, alpha: p.code, time: this.time, acc: ACCENT_RGB });
    x.strokeStyle = PAGES[this.cur].ink;
    x.lineWidth = p.code > 0.4 ? 3 : 1.6;
    x.beginPath();
    x.arc(p.x, p.y, r, 0, 7);
    x.stroke();
    if (r > 40) sheen(x, p.x, p.y, r - 2, 3, ACCENT);
  }
}
