'use client';

import { useEffect, useRef, useState } from 'react';
import { ROUTES, type PageKey } from '@/lib/lens/pages';
import { portfolioData } from '../../data/portfolio';
import LensLink from './LensLink';

const NAV: { key: keyof typeof ROUTES; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'path', label: 'Path' },
  { key: 'projects', label: 'Projects' },
  { key: 'contact', label: 'Contact' },
];

/** Header links carry data-nav: the engine recolours them as the lens sweeps past. */
export default function Header({ current }: { current: PageKey }) {
  return (
    <header className="top">
      <LensLink href="/" data-nav="" className="nb brand">
        Yanis&apos;s Resume
      </LensLink>
      <nav aria-label="Pages" className="links">
        {NAV.map((n) => (
          <LensLink
            key={n.key}
            href={ROUTES[n.key]}
            data-nav=""
            data-link=""
            className="nb"
            aria-current={current === n.key ? 'page' : undefined}
          >
            {n.label}
          </LensLink>
        ))}
      </nav>
      <CvMenu />
    </header>
  );
}

function CvMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onFocus = (e: FocusEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocus);
    };
  }, [open]);

  return (
    <div className="cv" ref={wrap}>
      <button
        ref={button}
        type="button"
        data-nav=""
        data-mag=""
        className="nb cv-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="cv-menu"
        aria-label="Download CV"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="cv-long">Download</span>CV
        <svg className="cv-chev" data-open={open ? '' : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div id="cv-menu" role="menu" aria-label="CV language" className="cv-menu">
          {portfolioData.cvFiles.map((cv) => (
            <a
              key={cv.file}
              role="menuitem"
              href={cv.file}
              download={cv.file.slice(1)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              {cv.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
