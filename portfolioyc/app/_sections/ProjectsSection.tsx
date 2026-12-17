'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import { useLens } from '../components/lens/LensContext';
import { useProjectPeek } from '../hooks/useProjectPeek';

const { projects } = portfolioData;

export default function ProjectsSection() {
  const engine = useLens();
  const [open, setOpen] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowEls = useRef<(HTMLButtonElement | null)[]>([]);
  const panelEls = useRef<(HTMLDivElement | null)[]>([]);
  const peekRef = useRef<HTMLDivElement>(null);
  const peek = useProjectPeek(peekRef);

  // Once a row has unfolded, scroll so it and its panel are in view.
  useEffect(() => {
    if (open === null) return;
    const id = window.setTimeout(
      () => {
        const box = scrollRef.current;
        const row = rowEls.current[open];
        const panel = panelEls.current[open];
        if (!box || !row || !panel || engine.cur !== 'projects' || engine.tr) return;
        const need = engine.box(row).y - 112;
        const end = engine.box(panel);
        const over = end.y + end.h - engine.H;
        const by = need < 0 ? need : over > 0 ? Math.min(over, need) : 0;
        if (Math.abs(by) > 4) box.scrollBy({ top: by, behavior: engine.reduce ? 'auto' : 'smooth' });
      },
      engine.reduce ? 0 : 640,
    );
    return () => window.clearTimeout(id);
  }, [open, engine]);

  return (
    <>
      <div data-scroll="" ref={scrollRef} className="scroll fade">
        <div className="projects-wrap">
          <div className="page-head">
            <h1 data-title="" className="h1-page">
              My <span className="b">Projects</span>
            </h1>
            <p data-in="" className="lede">
              A selection of the projects I enjoyed building the most, from school assignments to full-stack applications.
            </p>
          </div>
          <div className="rows">
            {projects.map((p, i) => (
              <div data-in="" key={p.id}>
                <h2 className="row-h">
                  <button
                    ref={(el) => {
                      rowEls.current[i] = el;
                    }}
                    type="button"
                    className="row"
                    data-row={i}
                    aria-expanded={open === i}
                    aria-controls={`pr-${p.id}`}
                    onClick={() => {
                      peek.hide();
                      setOpen((o) => (o === i ? null : i));
                    }}
                  >
                    <span className="nm">{p.title}</span>
                    <span className="ct">{p.type}</span>
                  </button>
                </h2>
                <div
                  id={`pr-${p.id}`}
                  ref={(el) => {
                    panelEls.current[i] = el;
                  }}
                  className="pan"
                  data-open={open === i ? '' : undefined}
                >
                  <div className="pan-clip">
                    <div className="pan-grid">
                      {p.imagePath && (
                        <Image
                          className="pan-img"
                          src={p.imagePath}
                          alt={`Screenshot of ${p.title}`}
                          width={1280}
                          height={720}
                          sizes="(max-width: 820px) 92vw, 46vw"
                          // Loaded up front so the circular reveal never shows an empty frame.
                          loading="eager"
                          style={{ objectPosition: p.focus ?? '50% 50%' }}
                        />
                      )}
                      <div className="pan-text">
                        <p className="pan-lead">{p.description}</p>
                        <p>
                          <strong>What I learned:</strong> {p.reflection}
                        </p>
                        <p className="pan-tech">{p.techStack.join(', ')}</p>
                        {p.siteUrl && (
                          <a
                            className="lk"
                            href={p.siteUrl.startsWith('http') ? p.siteUrl : `https://${p.siteUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {p.siteLabel ?? 'Visit site'}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div ref={peekRef} className="peek" aria-hidden="true">
        {/* One child per project, so the hovered row index picks its image. */}
        {projects.map((p) =>
          p.imagePath ? (
            <Image key={p.id} src={p.imagePath} alt="" width={300} height={300} sizes="300px" loading="eager" />
          ) : (
            <span key={p.id} />
          ),
        )}
      </div>
    </>
  );
}
