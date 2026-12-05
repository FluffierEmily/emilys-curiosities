// The left-edge track that is the reading-progress bar, with a clickable checkpoint pin per section.
import { useEffect, useRef, useState } from 'react';
import { scrollToSection, usePage, type Page, type SectionId } from './page';

type Metrics = { progress: number; starts: number[]; active: number; done: boolean[]; covers: boolean[] };

const ICONS: Record<SectionId, string> = {
  overview: 'M4 15c2-4 4-6 6-6s4 3 6 3 3-2 4-3M4 19h16', // trend line
  diagram: 'M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9Z', // water drop
  walkthrough: 'M5 18h4v-4h4v-4h4V6h2', // steps
};

function measure(nav: HTMLElement | null, sections: Page['sections']): Metrics {
  const doc = document.documentElement;
  const max = Math.max(1, doc.scrollHeight - window.innerHeight);
  const y = window.scrollY;
  const tops = sections.map((s) => {
    const el = document.getElementById(s.id);
    return el ? el.getBoundingClientRect().top + y : 0;
  });
  const starts = tops.map((t) => Math.min(1, Math.max(0, t / max)));
  const anchor = y + window.innerHeight * 0.35;
  let active = 0;
  tops.forEach((t, i) => {
    if (anchor >= t) active = i;
  });
  const progress = Math.min(1, Math.max(0, y / max));
  const atEnd = progress > 0.995;
  const done = tops.map((_, i) => (i < sections.length - 1 ? anchor >= tops[i + 1] : atEnd));
  // A pin whose label would sit over full-width content (the map) keeps its label hidden until hovered.
  const navBox = nav?.getBoundingClientRect();
  const wide = Array.from(document.querySelectorAll('[data-track-avoid]')).map((el) => el.getBoundingClientRect());
  const covers = starts.map((s) => {
    if (!navBox) return false;
    const pinY = navBox.top + s * navBox.height;
    return wide.some((r) => pinY > r.top - 24 && pinY < r.bottom + 24);
  });
  return { progress, starts, active: atEnd ? sections.length - 1 : active, done, covers };
}

export function ScrollTrack() {
  const { sections } = usePage();
  const nav = useRef<HTMLElement>(null);
  const [m, setM] = useState<Metrics>({ progress: 0, starts: [0, 0.4, 0.7], active: 0, done: [false, false, false], covers: [false, false, false] });

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setM(measure(nav.current, sections)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [sections]);

  // After a pin tap, the section's name shows for a moment.
  // It does not flash on load or while scrolling, so it never covers the line being read.
  const [flash, setFlash] = useState<{ i: number; n: number } | null>(null);
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 1200);
    return () => window.clearTimeout(t);
  }, [flash]);

  const pct = Math.round(m.progress * 100);

  return (
    <nav ref={nav} aria-label="Reading progress and sections" className="pointer-events-none fixed top-20 bottom-8 left-1 z-[800] w-8 sm:top-24 sm:bottom-10 sm:left-4 sm:w-10">
      {/* The track itself: the fill grows as you read. */}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="absolute top-0 bottom-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-white/80 shadow-inner ring-1 ring-sky-200/80 sm:w-1.5"
      >
        <div className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-sky-300 via-sky-400 to-pink-400" style={{ height: `${m.progress * 100}%` }} />
        {/* A small glowing bead rides the end of the fill. */}
        <div
          aria-hidden
          className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(244,114,182,0.45)] sm:h-3 sm:w-3"
          style={{ top: `${m.progress * 100}%` }}
        />
      </div>
      {/* The checkpoint pins, placed where each section starts. */}
      <ol>
        {sections.map((s, i) => {
          const isActive = m.active === i;
          const done = m.done[i];
          const passed = m.progress >= m.starts[i] - 0.001;
          return (
            <li key={s.id} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: `${m.starts[i] * 100}%` }}>
              <button
                type="button"
                aria-label={`${s.label}${done ? ' (read)' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  scrollToSection(s.id);
                  setFlash((f) => ({ i, n: (f?.n ?? 0) + 1 }));
                }}
                // 44px hit area on every screen; the visible pin inside stays small on phones.
                className="group pointer-events-auto relative grid h-11 w-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-600"
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full shadow-md ring-2 transition sm:h-9 sm:w-9 ${
                    isActive
                      ? 'scale-110 bg-pink-400 text-white ring-white'
                      : passed
                        ? 'bg-sky-500 text-white ring-white group-hover:bg-sky-600'
                        : 'bg-white text-sky-700 ring-sky-200 group-hover:ring-sky-400'
                  }`}
                >
                  {done && !isActive ? (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={ICONS[s.id]} />
                    </svg>
                  )}
                </span>
                {/* Section name: always shown on wide screens, otherwise on hover, focus, or for a moment after it changes. */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute top-1/2 left-full -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-md transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${m.covers[i] ? '' : 'xl:translate-x-0 xl:opacity-100'} ${
                    isActive ? 'bg-pink-500 text-white' : 'bg-slate-800 text-white xl:bg-white/95 xl:text-sky-900 xl:ring-1 xl:ring-sky-200'
                  } ${flash?.i === i ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'}`}
                >
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
