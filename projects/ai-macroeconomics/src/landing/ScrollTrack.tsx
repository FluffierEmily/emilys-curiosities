// the right-edge track that is the reading-progress bar, with section flags.
import { useEffect, useState } from 'react';
import { sections } from './content';
import { scrollToSection } from './data';

type Metrics = { progress: number; starts: number[]; active: number; done: boolean[] };

const ICONS: Record<(typeof sections)[number]['id'], string> = {
  overview: 'M4 15c2-4 4-6 6-6s4 3 6 3 3-2 4-3M4 19h16', // trend line
  diagram: 'M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9Z', // water drop
  walkthrough: 'M5 18h4v-4h4v-4h4V6h2', // steps
};

function measure(): Metrics {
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
  return { progress, starts, active: atEnd ? sections.length - 1 : active, done };
}

export function ScrollTrack() {
  const [m, setM] = useState<Metrics>({ progress: 0, starts: [0, 0.4, 0.7], active: 0, done: [false, false, false] });

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setM(measure()));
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
  }, []);

  const pct = Math.round(m.progress * 100);

  return (
    <nav aria-label="Reading progress and sections" className="pointer-events-none fixed top-20 right-2 bottom-24 z-[800] w-10 sm:top-24 sm:right-4 sm:bottom-28">
      {/* the track itself */}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="absolute top-0 right-[14px] bottom-0 w-1 rounded-full bg-white/80 shadow-inner ring-1 ring-sky-200/80 sm:right-[17px] sm:w-1.5"
      >
        <div className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-sky-300 via-sky-400 to-pink-400" style={{ height: `${m.progress * 100}%` }} />
        {/* thumb: a little cloud riding the fill */}
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: `${m.progress * 100}%` }}>
          <svg aria-hidden viewBox="0 0 40 26" className="h-5 w-8 drop-shadow-[0_2px_4px_rgba(30,90,160,0.35)] sm:h-6 sm:w-9">
            <path d="M8 24a7 7 0 0 1 1.5-13.8A10 10 0 0 1 28 7.5a8 8 0 0 1 5 16.5Z" fill="#fff" stroke="#f9a8d4" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
      {/* the checkpoint flags */}
      <ol>
        {sections.map((s, i) => {
          const isActive = m.active === i;
          const done = m.done[i];
          const passed = m.progress >= m.starts[i] - 0.001;
          return (
            <li key={s.id} className="absolute right-0 -translate-y-1/2" style={{ top: `${m.starts[i] * 100}%` }}>
              <a
                href={`#${s.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(s.id);
                }}
                className={`pointer-events-auto group flex items-center justify-end gap-2 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 xl:pl-1`}
              >
                <span
                  className={`hidden items-center gap-1.5 rounded-full py-1.5 pr-3 pl-3 text-sm font-semibold whitespace-nowrap shadow-md ring-1 transition xl:inline-flex ${
                    isActive
                      ? 'bg-pink-400 text-slate-950 ring-pink-300'
                      : done
                        ? 'bg-sky-100 text-sky-900 ring-sky-200'
                        : 'bg-white/90 text-slate-700 ring-sky-100 group-hover:bg-white'
                  }`}
                >
                  {done && <span aria-hidden>✓</span>}
                  {s.label}
                  <span className="sr-only">{done ? ' (read)' : isActive ? ' (you are here)' : ''}</span>
                </span>
                <span
                  className={`relative grid h-8 w-8 shrink-0 sm:h-10 sm:w-10 place-items-center rounded-full shadow-md ring-2 transition ${
                    isActive ? 'scale-110 bg-pink-400 text-white ring-white' : passed ? 'bg-sky-500 text-white ring-white' : 'bg-white text-sky-700 ring-sky-200 group-hover:ring-sky-400'
                  }`}
                >
                  <span className="sr-only xl:hidden">
                    {s.label}
                    {done ? ' (read)' : isActive ? ' (you are here)' : ''}
                  </span>
                  {done && !isActive ? (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={ICONS[s.id]} />
                    </svg>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
