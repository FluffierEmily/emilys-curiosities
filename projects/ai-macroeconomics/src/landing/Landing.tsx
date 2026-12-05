// The sky-and-blush proposal page: a left-edge progress track with section pins,
// an overview with problem tiles and a chart carousel, the policy map, and a scrolling walkthrough.
// The page renders this component with the content bundle from dignity/.
import { useCallback, useState, type ReactNode } from 'react';
import { ChartCarousel } from './Charts';
import { CloudShape } from './Illustrations';
import { MapDiagram } from './MapDiagram';
import { NodeModal } from './NodeModal';
import { PageContext, scrollToSection, usePage, type Page, type SectionId, type Tone } from './page';
import { Cite, RichText } from './Rich';
import { ScrollTrack } from './ScrollTrack';
import { Walkthrough } from './Walkthrough';

const CSS = `
html { scrollbar-gutter: stable; }
.lp-reveal { transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
.lp-reveal[data-reveal='wait'] { opacity: 0; transform: translateY(24px); }
@keyframes lp-dash { to { stroke-dashoffset: -48; } }
.lp-flow { animation: lp-dash 2.6s linear infinite; }
@keyframes lp-spin { to { transform: rotate(360deg); } }
.lp-spin { transform-box: fill-box; transform-origin: center; animation: lp-spin 16s linear infinite; }
@keyframes lp-drift { 50% { transform: translateX(22px); } }
.lp-drift { animation: lp-drift 20s ease-in-out infinite; }
@keyframes lp-float { 50% { transform: translateY(-10px); } }
.lp-float { animation: lp-float 9s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .lp-root *, .lp-root *::before, .lp-root *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`;

// Extra left padding keeps content clear of the fixed progress track until the margins are wide enough.
const wrap = 'mx-auto w-full max-w-[60rem] pr-4 pl-12 sm:pr-6 sm:pl-20 xl:pl-6';

function SectionHeading({ index, id, title, children }: { index: number; id: string; title: string; children?: ReactNode }) {
  const { sections } = usePage();
  return (
    <header className="mb-8 sm:mb-10">
      <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/90 py-1 pr-3.5 pl-1 text-sm font-semibold text-sky-900 shadow-sm ring-1 ring-sky-100">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-pink-300 text-slate-950">{index}</span>
        Part {index} of {sections.length}
      </p>
      <h2 id={id} className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {children && <div className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-700">{children}</div>}
    </header>
  );
}

function Hero() {
  const { headline, title } = usePage();
  const [headFirst, ...headRest] = headline.split(/(?<=\.)\s+/);
  return (
    <div className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* Sky */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_80%_15%,#fbcfe8_0%,transparent_70%),radial-gradient(55%_45%_at_10%_30%,#bae6fd_0%,transparent_70%),linear-gradient(180deg,#d6ecfd_0%,#eef6ff_55%,#fdf2f8_100%)]" />
      <svg aria-hidden viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
        <g className="lp-drift">
          <CloudShape x={80} y={110} s={2.2} opacity={0.95} />
          <CloudShape x={860} y={70} s={2.8} />
          <CloudShape x={640} y={300} s={1.4} fill="#fde7f1" />
        </g>
        <g className="lp-float">
          <CloudShape x={980} y={420} s={1.9} opacity={0.9} />
          <CloudShape x={160} y={480} s={1.5} fill="#fdf2f8" />
        </g>
        <path d="M0 640 Q150 590 300 630 T600 625 T900 615 T1200 630 V700 H0Z" fill="#fff" opacity="0.85" />
      </svg>

      <div className={`${wrap} pt-5`}>
        <a
          href="/"
          className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white/85 px-4 text-sm font-semibold text-sky-900 shadow-sm ring-1 ring-white backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          ← All curiosities
        </a>
      </div>

      <div className={`${wrap} flex flex-1 flex-col justify-center py-16`}>
        <h1 className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold tracking-wide text-pink-800 uppercase shadow-sm ring-1 ring-pink-100">
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M7 18a4 4 0 0 1 .5-8A6 6 0 0 1 19 11a3.5 3.5 0 0 1-1 7Z" />
          </svg>
          {title}
        </h1>
        <p className="max-w-3xl text-[2rem] leading-[1.15] font-bold tracking-tight text-balance text-slate-900 sm:text-5xl lg:text-6xl">
          <RichText text={headFirst} />
        </p>
        {headRest.length > 0 && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-700 sm:text-xl">
            <RichText text={headRest.join(' ')} />
          </p>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => scrollToSection('problems')}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-sky-600 px-6 font-semibold text-white shadow-[0_12px_30px_-10px_rgba(2,132,199,0.7)] transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Start with the problem <span aria-hidden>↓</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('diagram')}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/90 px-6 font-semibold text-sky-900 shadow-sm ring-1 ring-sky-100 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Explore the map
          </button>
        </div>
      </div>
    </div>
  );
}

const TILE_TONES = ['from-sky-100/90 to-white', 'from-pink-100/90 to-white', 'from-pink-100/90 to-white', 'from-sky-100/90 to-white'];
const TONE_TILE: Record<Tone, string> = { sky: TILE_TONES[0], pink: TILE_TONES[1], violet: 'from-violet-100/90 via-pink-50/80 to-white' };

function ProblemTiles() {
  const { problems } = usePage().overview;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
      {problems.map((p, i) => (
        <li
          key={p.id}
          className={`relative rounded-[2rem] border border-white bg-gradient-to-br ${p.tone ? TONE_TILE[p.tone] : TILE_TONES[i % TILE_TONES.length]} p-6 shadow-[0_16px_40px_-22px_rgba(30,90,160,0.4)] sm:p-7${p.wide ? ' sm:col-span-2' : ''}`}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
            <svg viewBox="0 0 80 34" className="absolute -top-1 -right-3 w-28 opacity-80">
              <CloudShape x={0} y={0} s={1} />
            </svg>
          </div>
          <p className="relative text-4xl font-extrabold tracking-tight text-sky-900 tabular-nums sm:text-[2.6rem]">{p.stat.value}</p>
          <p className="relative mt-1 text-sm text-slate-600">
            <RichText text={p.stat.label} />
            <Cite id={p.stat.source} />
          </p>
          <h3 className="relative mt-5 text-lg font-bold text-slate-900">{p.title}</h3>
          <p className={`relative mt-2 leading-relaxed text-slate-700${p.wide ? ' max-w-3xl' : ''}`}>
            <RichText text={p.body} />
          </p>
        </li>
      ))}
    </ul>
  );
}

const TREND_ICONS = [
  'M4 18h16M7 15V9m5 6V6m5 9v-4', // bars
  'M8 7a3 3 0 1 0 0 .01M16 7a3 3 0 1 0 0 .01M3 19c1-3 3-4.5 5-4.5s4 1.5 5 4.5m1.5-3.5c.5-.8 1.2-1 1.5-1 2 0 4 1.5 5 4.5', // people
  'M9 3h6M10 3v5l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', // flask
  'M3 5h18v11H3Z M8 20h8M12 16v4', // screen
];

function Trends() {
  const { trendsTitle, trends } = usePage().overview;
  return (
    <div className="mt-14">
      <h3 className="mb-4 text-xl font-bold text-slate-900">{trendsTitle}</h3>
      <ul className="grid gap-3 sm:grid-cols-2">
        {trends.map((t, i) => (
          <li key={i} className="flex gap-3 rounded-3xl bg-white/85 p-4 shadow-sm ring-1 ring-sky-100">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-100 text-sky-700">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={TREND_ICONS[i % TREND_ICONS.length]} />
              </svg>
            </span>
            <p className="leading-relaxed text-slate-700">
              <RichText text={t} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SourcesList() {
  const { citedSources, sources } = usePage();
  return (
    <section aria-labelledby="lp-sources" className={`${wrap} pt-20`}>
      <div className="rounded-[2rem] bg-white/80 p-6 shadow-sm ring-1 ring-sky-100 sm:p-8">
        <h2 id="lp-sources" className="text-xl font-bold text-slate-900">
          Sources
        </h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">The numbers in the pink bubbles point here.</p>
        <ol className="gap-x-8 text-sm sm:columns-2">
          {citedSources.map((id, i) => (
            <li key={id} className="mb-2 flex break-inside-avoid gap-2">
              <span className="mt-0.5 grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-pink-100 px-1 text-[0.68rem] font-semibold text-pink-800">{i + 1}</span>
              <a href={sources[id].url} target="_blank" rel="noopener noreferrer" className="text-slate-700 underline decoration-sky-200 underline-offset-2 hover:text-sky-900 hover:decoration-sky-400">
                {sources[id].label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Stress-test totals as rows of small figures, one row per review, for pages that give them. */
function StressStats() {
  const rows = usePage().map.stressStats;
  if (!rows) return null;
  return (
    <div className="mb-6 max-w-2xl space-y-3">
      {rows.map((row) => (
        <div key={row.label}>
          <p className="mb-1.5 text-sm font-semibold text-violet-900">{row.label}</p>
          <ul className="flex flex-wrap gap-2" aria-label={`${row.label} in numbers`}>
            {row.stats.map((s) => (
              <li key={s.label} className="flex items-baseline gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-sm shadow-sm ring-1 ring-violet-100">
                <span className="text-lg font-bold text-violet-900 tabular-nums">{s.value}</span>
                <span className="text-slate-700">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A proposal page. `page` is the content bundle every section reads from. */
export default function Landing({ page }: { page: Page }) {
  return (
    <PageContext value={page}>
      <LandingBody />
    </PageContext>
  );
}

function LandingBody() {
  const { sections, overview, map, walkthrough } = usePage();
  // Cards opened in this visit to the dialog, oldest first. Following a connection pushes; Back pops.
  const [trail, setTrail] = useState<string[]>([]);
  const openId = trail.length ? trail[trail.length - 1] : null;
  const prevId = trail.length > 1 ? trail[trail.length - 2] : null;
  const open = useCallback((id: string) => setTrail([id]), []);
  const close = useCallback(() => setTrail([]), []);
  const goBack = useCallback(() => setTrail((t) => t.slice(0, -1)), []);
  // Following a link back to the card just visited counts as going back, so the trail doesn't loop.
  const follow = useCallback((id: string) => setTrail((t) => (t.length > 1 && t[t.length - 2] === id ? t.slice(0, -1) : [...t, id])), []);
  const label = (id: SectionId) => sections.find((s) => s.id === id)!.label;

  return (
    <div className="lp-root relative min-h-screen overflow-x-clip bg-[linear-gradient(180deg,#eef6ff_0%,#fdf4f9_30%,#eef7ff_60%,#fff5fa_100%)] font-sans text-slate-800 [color-scheme:light]">
      <style>{CSS}</style>
      <ScrollTrack />

      <main className="pb-16">
        <section id="overview" tabIndex={-1} aria-label={label('overview')} className="outline-none">
          <Hero />
          <div id="problems" tabIndex={-1} className={`${wrap} scroll-mt-6 pt-16 outline-none`}>
            <SectionHeading index={1} id="lp-overview" title={label('overview')}>
              {overview.intro}
            </SectionHeading>
            <ProblemTiles />
            <Trends />
            <div className="mt-14">
              <h3 className="mb-1 text-xl font-bold text-slate-900">{overview.chartsTitle}</h3>
              <p className="mb-4 text-slate-600">Swipe, use the arrows, or pick a dot.</p>
              <ChartCarousel />
            </div>
          </div>
        </section>

        <section id="diagram" tabIndex={-1} aria-labelledby="lp-diagram" className={`${wrap} scroll-mt-4 pt-24 outline-none`}>
          <SectionHeading index={2} id="lp-diagram" title={label('diagram')}>
            {map.intro}
          </SectionHeading>
          <p className="mb-6 max-w-2xl border-l-4 border-violet-200 pl-4 leading-relaxed text-slate-700">
            <span className="font-semibold text-slate-900">How we stress-tested it:</span> <RichText text={map.stressTest} />
          </p>
          <StressStats />
          <MapDiagram onOpen={open} />
        </section>

        <section id="walkthrough" tabIndex={-1} aria-labelledby="lp-walk" className={`${wrap} scroll-mt-4 pt-24 outline-none`}>
          <SectionHeading index={3} id="lp-walk" title={label('walkthrough')}>
            {walkthrough.intro}
          </SectionHeading>
          <Walkthrough onOpen={open} />
        </section>

        <SourcesList />
      </main>

      {/* Keyed so that each card change remounts the dialog at the top. Each mount hands focus back to whatever had it
          before, so the chain of remounts ends with focus on the original opener when the dialog closes. */}
      {openId && <NodeModal key={openId} id={openId} onClose={close} onOpen={follow} back={prevId ? { id: prevId, onBack: goBack } : undefined} />}
    </div>
  );
}
