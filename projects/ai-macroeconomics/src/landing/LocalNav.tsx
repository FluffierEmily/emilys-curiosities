// The sticky local nav: page name, a link to each section, and along its bottom edge the reading-progress
// line with a tick where each section starts. On phones the section links fold into a menu.
import { useState } from 'react';
import { scrollToSection, usePage } from './page';
import type { Progress } from './scroll';

export function LocalNav({ p }: { p: Progress }) {
  const { sections } = usePage();
  const [open, setOpen] = useState(false);
  const pct = Math.round(p.progress * 100);

  return (
    <header className="sticky top-0 z-[700] border-b border-black/10 bg-[#fbfbfd]/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-13 w-full max-w-[1024px] items-center justify-between gap-3 px-4 sm:px-6">
        <a href="/" className="inline-flex min-h-11 items-center text-[0.82rem] text-[#1d1d1f]/70 hover:text-[#1d1d1f]">
          <span aria-hidden>←</span>
          <span className="sr-only sm:not-sr-only sm:ml-1">All curiosities</span>
        </a>
        <p className="text-[1.1rem] font-semibold tracking-[-0.02em] text-[#1d1d1f] sm:text-[1.3rem]">Dignity Guarantee</p>
        <nav aria-label="Reading progress and sections" className="hidden sm:block">
          <ol className="flex items-center gap-6">
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-label={`${s.label}${p.fills[i] >= 0.999 ? ' (read)' : ''}`}
                  aria-current={p.active === i ? 'location' : undefined}
                  onClick={() => scrollToSection(s.id)}
                  className={`min-h-11 text-[0.8rem] transition ${p.active === i ? 'font-semibold text-[#1d1d1f]' : 'text-[#1d1d1f]/60 hover:text-blue-600'}`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="lp-section-menu"
          aria-label="Sections"
          onClick={() => setOpen((o) => !o)}
          className="grid h-11 w-11 place-items-center text-[#1d1d1f] sm:hidden"
        >
          <svg aria-hidden viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </button>
      </div>

      {open && (
        <nav id="lp-section-menu" aria-label="Sections" className="border-t border-black/5 px-4 pb-3 sm:hidden">
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={p.active === i ? 'location' : undefined}
                  onClick={() => {
                    setOpen(false);
                    scrollToSection(s.id);
                  }}
                  className={`flex min-h-12 w-full items-center justify-between border-b border-black/5 text-left text-[1.05rem] ${p.active === i ? 'font-semibold text-[#1d1d1f]' : 'text-[#1d1d1f]/70'}`}
                >
                  {s.label}
                  <span className="text-sm text-[#6e6e73] tabular-nums">{Math.round(p.fills[i] * 100)}% read</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {/* The progress line, with a tick where each section after the first starts. */}
      <div role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="absolute inset-x-0 -bottom-px h-[3px]">
        <div className="h-full bg-gradient-to-r from-green-500 to-blue-500" style={{ width: `${p.progress * 100}%` }} />
        {p.starts.slice(1).map((s, i) => (
          <span
            key={i}
            aria-hidden
            className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[#fbfbfd] ${p.progress >= s ? 'bg-blue-500' : 'bg-black/20'}`}
            style={{ left: `${s * 100}%` }}
          />
        ))}
      </div>
    </header>
  );
}
