'use client';

import Image from 'next/image';
import { useMemo, useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import { stepStyle, useTimeline } from '../hooks/useTimeline';

const steps = portfolioData.path;
const LAST = steps.length - 1;

export default function PathSection() {
  const stage = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const stepEls = useRef<(HTMLElement | null)[]>([]);
  const yearEls = useRef<(HTMLButtonElement | null)[]>([]);
  const refs = useMemo(() => ({ stage, ruler, mark, steps: stepEls, years: yearEls }), []);
  const { setStep } = useTimeline(steps.length, refs);

  return (
    <div data-scroll="" className="scroll fade">
      <div className="path-wrap">
        <div className="page-head">
          <h1 data-title="" className="h1-page">
            My <span className="b">Path.</span>
          </h1>
          <p data-in="" className="lede">
            From my high school years to today: the education that shaped me and the professional experiences that made me grow.
          </p>
        </div>

        <div data-in="" ref={stage} className="stage">
          {steps.map((s, i) => (
            <article
              key={s.id}
              ref={(el) => {
                stepEls.current[i] = el;
              }}
              className="st"
              style={stepStyle(i, LAST, true)}
              aria-hidden={i === LAST ? undefined : true}
            >
              <Image
                className={s.contain ? 'im contain' : 'im'}
                src={s.image}
                alt={s.organization}
                width={400}
                height={400}
                sizes="(max-width: 820px) 170px, 400px"
                // Neighbouring steps slide in during the timeline: have them ready.
                loading="eager"
                draggable={false}
              />
              <div className="st-body">
                <p className="st-period">{s.period}</p>
                <h2>{s.title}</h2>
                <p>
                  <strong>{s.organization}</strong>, {s.location}
                </p>
                <p className="st-text">{s.description}</p>
                <p className="st-tags">{s.tags.join(', ')}</p>
              </div>
            </article>
          ))}
        </div>

        <div data-in="" ref={ruler} className="ruler" role="group" aria-label="Years">
          <div aria-hidden="true" className="ticks" />
          <div ref={mark} aria-hidden="true" className="mark" style={{ left: `${((LAST + 0.5) / steps.length) * 100}%` }} />
          <div className="years">
            {steps.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  yearEls.current[i] = el;
                }}
                type="button"
                className="yr"
                aria-label={`${s.year}, ${s.short}`}
                aria-current={i === LAST ? 'step' : undefined}
                onClick={() => setStep(i)}
              >
                <b>{s.year}</b>
                <span className="or">{s.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
