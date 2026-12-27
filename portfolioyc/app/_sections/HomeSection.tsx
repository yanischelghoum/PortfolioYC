'use client';

import Image from 'next/image';
import { useCallback, useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import LensLink from '../components/lens/LensLink';
import { useLens } from '../components/lens/LensContext';
import { useLetterFocus } from '../hooks/useLetterFocus';

const { hero, contact } = portfolioData;

function Letters({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {Array.from(text).map((ch, i) =>
        ch === ' ' ? <span key={i} className="sp" /> : <span key={i} data-l="">{ch}</span>,
      )}
    </span>
  );
}

export default function HomeSection() {
  const engine = useLens();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useLetterFocus(titleRef);
  // The code lens reads the portrait box; GRID is laid over this element.
  const portraitRef = useCallback(
    (el: HTMLDivElement | null) => {
      engine.setPortrait(el);
    },
    [engine],
  );

  return (
    <div data-scroll="" className="scroll">
      <div className="hero">
        <div data-in="" className="photo" ref={portraitRef}>
          <Image
            src={hero.photoUrl}
            alt="Portrait of Yanis Chelghoum"
            width={1100}
            height={1100}
            sizes="(max-width: 820px) 88vw, 54vw"
            priority
            draggable={false}
          />
        </div>
        <h1 ref={titleRef} data-title="" aria-label="From frames to frameworks." className="home-title">
          <Letters text="From frames" />
          <Letters text="to frameworks." />
        </h1>
        <div data-in="" className="hero-intro">
          <p className="hero-lead">{hero.catchphrase}</p>
          <p className="hero-school">
            <Image src="/icons/epitech.png" alt="" width={40} height={35} />
            {hero.school}
          </p>
          <p className="hero-note">{hero.internship}</p>
        </div>
        <div data-in="" className="ctas">
          <LensLink href="/projects" data-mag="" className="btn btn-dark">
            Discover my projects
          </LensLink>
          <LensLink href="/contact" data-mag="" className="btn btn-ghost">
            Hire me
          </LensLink>
        </div>
        <nav data-in="" aria-label="Elsewhere" className="socials">
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Image src="/icons/linkedin.png" alt="" width={64} height={64} />
          </a>
          <a href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Image src="/icons/github.png" alt="" width={64} height={64} />
          </a>
          <a href={`mailto:${contact.email}`} aria-label="Email">
            <Image src="/icons/email.png" alt="" width={64} height={64} />
          </a>
        </nav>
      </div>
    </div>
  );
}
