// The proposal page, one idea per screen: a sticky local nav whose bottom edge is the reading-progress line,
// a centred title and a full-width band for the rest of the headline, two-tone section headings,
// large white cards that scale in, the policy map, and the walkthrough with its dot pager.
// The page renders this component with the content bundle from dignity/.
import { useCallback, useState, type ReactNode } from 'react';
import { ChartCarousel } from './Charts';
import { LocalNav } from './LocalNav';
import { MapDiagram } from './MapDiagram';
import { NodeModal } from './NodeModal';
import { PageContext, scrollToSection, usePage, type Page, type SectionId } from './page';
import { Cite, RichText } from './Rich';
import { STEP_SELECTOR, useReadingProgress, useReveal } from './scroll';
import { StepPager, Walkthrough } from './Walkthrough';

const CSS = `
.lp-root { letter-spacing: -0.011em; }
.lp-root [data-reveal] { transition: opacity 1s ease, transform 1s cubic-bezier(.16,1,.3,1); }
.lp-root [data-reveal='wait'] { opacity: 0; transform: scale(.94) translateY(40px); }
.lp-grad { background: linear-gradient(100deg, var(--color-green-500) 0%, #0b9bd6 55%, var(--color-blue-500) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
@keyframes lp-dash { to { stroke-dashoffset: -48; } }
.lp-flow { animation: lp-dash 2.6s linear infinite; }
@keyframes lp-spin { to { transform: rotate(360deg); } }
.lp-spin { transform-box: fill-box; transform-origin: center; animation: lp-spin 16s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .lp-root *, .lp-root *::before, .lp-root *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  .lp-root [data-reveal] { opacity: 1; transform: none; }
}
`;

const wrap = 'mx-auto w-full max-w-[1024px] px-4 sm:px-6';
const card = 'rounded-[28px] bg-white';
const sectionHeading = 'max-w-3xl text-[2.2rem] leading-[1.1] sm:text-[3.2rem]';
const subHeading = 'text-[2rem] leading-tight sm:text-[2.6rem]';

/** The page's first sentence and the rest, split at the first full stop. */
function splitLead(text: string): [string, string] {
  const [first, ...rest] = text.split(/(?<=\.)\s+/);
  return [first, rest.join(' ')];
}

/** A two-tone heading: a bold lead, then a grey continuation. */
function TwoTone({ id, lead, children, as: As = 'h2', className = '' }: { id?: string; lead: string; children?: ReactNode; as?: 'h2' | 'h3'; className?: string }) {
  return (
    <As id={id} className={`font-semibold tracking-[-0.022em] text-balance ${className}`}>
      <span className="text-[#1d1d1f]">{lead}</span> {children && <span className="text-[#6e6e73]">{children}</span>}
    </As>
  );
}

function Hero() {
  const { headline, title } = usePage();
  const [first, rest] = splitLead(headline);
  return (
    <div className="bg-white">
      <div className={`${wrap} flex min-h-[78svh] flex-col items-center justify-center py-20 text-center`}>
        <h1 className="text-[3.1rem] leading-[1.02] font-bold tracking-[-0.045em] text-[#1d1d1f] sm:text-[6.5rem]">{title}</h1>
        <p className="mt-7 max-w-3xl text-[1.45rem] leading-snug font-semibold tracking-[-0.02em] text-balance text-[#1d1d1f] sm:text-[2.1rem]">
          <RichText text={first} />
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => scrollToSection('overview')} className="min-h-11 rounded-full bg-blue-500 px-6 text-[1.05rem] text-white hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            Start with the problem
          </button>
          <button type="button" onClick={() => scrollToSection('diagram')} className="min-h-11 rounded-full px-6 text-[1.05rem] text-blue-600 ring-1 ring-blue-500 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            Explore the map
          </button>
        </div>
      </div>
      <div className="bg-[radial-gradient(70%_60%_at_20%_20%,#c9f2d9_0%,transparent_70%),radial-gradient(60%_60%_at_85%_80%,#cfe5ff_0%,transparent_70%),linear-gradient(180deg,#eaf6ef,#e6effa)] py-24 sm:py-36">
        <p className="mx-auto max-w-3xl px-5 text-center text-[1.15rem] leading-relaxed font-medium text-[#1d1d1f] sm:text-[1.35rem]">
          <RichText text={rest} />
        </p>
      </div>
    </div>
  );
}

/** Each problem gets a card of its own, led by its number. */
function Problems() {
  const { problems } = usePage().overview;
  return (
    <ul className="mt-12 space-y-5">
      {problems.map((pr) => (
        <li key={pr.id} data-reveal className={`${card} flex min-h-[62svh] flex-col justify-center px-6 py-14 text-center sm:px-16`}>
          <p className="lp-grad text-[3.4rem] leading-none font-bold tracking-[-0.04em] sm:text-[6rem]">{pr.stat.value}</p>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] text-[#6e6e73]">
            <RichText text={pr.stat.label} />
            <Cite id={pr.stat.source} />
          </p>
          <TwoTone as="h3" lead={pr.title + '.'} className="mx-auto mt-10 max-w-2xl text-left text-[1.35rem] leading-snug sm:text-center sm:text-[1.75rem]" />
          <p className="mx-auto mt-4 max-w-2xl text-left text-[1.05rem] leading-relaxed text-[#424245] sm:text-center">
            <RichText text={pr.body} />
          </p>
        </li>
      ))}
    </ul>
  );
}

function Trends() {
  const { trendsTitle, trends } = usePage().overview;
  return (
    <div data-reveal className="mt-24">
      <TwoTone as="h3" lead={trendsTitle + '.'} className={subHeading} />
      <ul className="mt-8 grid gap-5 sm:grid-cols-2">
        {trends.map((t, i) => (
          <li key={i} className={`${card} p-7 text-[1.02rem] leading-relaxed text-[#424245]`}>
            <span aria-hidden className="mb-4 block h-1 w-8 rounded-full bg-green-500" />
            <RichText text={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Stress-test totals, one card of figures per review. */
function StressStats() {
  const rows = usePage().map.stressStats;
  if (!rows) return null;
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} data-reveal className={`${card} p-7`}>
          <p className="text-[0.9rem] font-semibold text-[#6e6e73]">{row.label}</p>
          <ul aria-label={`${row.label} in numbers`} className="mt-4 grid grid-cols-2 gap-5">
            {row.stats.map((s) => (
              <li key={s.label}>
                <span className="lp-grad block text-[2.6rem] leading-none font-bold tracking-[-0.04em]">{s.value}</span>
                <span className="mt-1 block text-[0.92rem] text-[#424245]">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The hard questions: each primary objection gets a card of its own; the narrower ones share a grid. */
function ScepticQuestions() {
  const { primary, secondary, source } = usePage().sceptic;
  return (
    <>
      <p data-reveal className="mt-6 max-w-2xl text-[1.15rem] leading-relaxed text-[#424245]">
        Primary objections could sink the plan if the answer were wrong. Where the honest answer is “not solved”, it says so.
        <Cite id={source} />
      </p>
      <ul className="mt-12 space-y-5">
        {primary.map((o) => {
          const [verdict, rest] = splitLead(o.answer);
          return (
            <li key={o.question} data-reveal className={`${card} flex min-h-[62svh] flex-col justify-center px-6 py-14 sm:px-16`}>
              <p className="text-[0.9rem] font-semibold text-[#6e6e73]">Primary objection</p>
              <TwoTone as="h3" lead={o.question} className="mt-3 max-w-3xl text-[1.7rem] leading-tight sm:text-[2.4rem]">
                <RichText text={verdict} />
              </TwoTone>
              <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-[#424245]">
                <RichText text={rest} />
              </p>
              {o.status && <p className="mt-6 max-w-2xl text-[0.9rem] font-semibold text-[#1d1d1f]">{o.status}.</p>}
            </li>
          );
        })}
      </ul>
      <div data-reveal className="mt-24">
        <TwoTone as="h3" lead="Narrower questions." className={subHeading}>
          Secondary objections.
        </TwoTone>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {secondary.map((o) => (
            <li key={o.question} className={`${card} p-7`}>
              <span aria-hidden className="mb-4 block h-1 w-8 rounded-full bg-green-500" />
              <h4 className="text-[1.1rem] leading-snug font-semibold text-[#1d1d1f]">{o.question}</h4>
              <p className="mt-3 text-[1.02rem] leading-relaxed text-[#424245]">
                <RichText text={o.answer} />
              </p>
              {o.status && <p className="mt-3 text-[0.9rem] font-semibold text-[#1d1d1f]">{o.status}.</p>}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function SourcesList() {
  const { citedSources, sources } = usePage();
  return (
    <footer aria-labelledby="lp-sources" className="border-t border-black/10 bg-[#f5f5f7] pt-10 pb-24">
      <div className={wrap}>
        <h2 id="lp-sources" className="text-[0.9rem] font-semibold text-[#1d1d1f]">
          Sources
        </h2>
        <p className="mt-1 text-[0.76rem] text-[#6e6e73]">The numbers in the citation bubbles point here.</p>
        <ol className="mt-3 gap-x-10 text-[0.76rem] leading-relaxed text-[#6e6e73] sm:columns-2">
          {citedSources.map((id, i) => (
            <li key={id} className="mb-1.5 break-inside-avoid">
              {i + 1}.{' '}
              <a href={sources[id].url} target="_blank" rel="noopener noreferrer" className="hover:text-[#1d1d1f] hover:underline">
                {sources[id].label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </footer>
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
  const { sections, overview, map, walkthrough, sceptic } = usePage();
  const p = useReadingProgress(
    sections.map((s) => s.id),
    STEP_SELECTOR,
  );
  useReveal();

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
  const [mapLead, mapRest] = splitLead(map.intro);
  const walkIndex = sections.findIndex((s) => s.id === 'walkthrough');
  const inWalkthrough = p.active === walkIndex && p.step >= 0 && p.fills[walkIndex] < 0.999;

  return (
    <div className="lp-root min-h-screen overflow-x-clip bg-[#f5f5f7] font-sans text-[#1d1d1f] [color-scheme:light]">
      <style>{CSS}</style>
      <LocalNav p={p} />

      <main>
        <Hero />

        <section id="overview" tabIndex={-1} aria-labelledby="lp-overview" className={`${wrap} scroll-mt-14 pt-28 pb-10 outline-none`}>
          <TwoTone id="lp-overview" lead={label('overview') + '.'} className={sectionHeading}>
            {overview.intro}
          </TwoTone>
          <Problems />
          <Trends />
          <div data-reveal className="mt-24">
            <TwoTone as="h3" lead={overview.chartsTitle + '.'} className={subHeading}>
              Swipe, use the arrows, or pick a dot.
            </TwoTone>
            <div className="mt-8">
              <ChartCarousel />
            </div>
          </div>
        </section>

        <section id="diagram" tabIndex={-1} aria-labelledby="lp-diagram" className={`${wrap} scroll-mt-14 pt-28 pb-10 outline-none`}>
          <TwoTone id="lp-diagram" lead={label('diagram') + '.'} className={sectionHeading}>
            {mapLead}
          </TwoTone>
          {mapRest && (
            <p data-reveal className="mt-6 max-w-2xl text-[1.15rem] leading-relaxed text-[#424245]">
              {mapRest}
            </p>
          )}
          <p data-reveal className="mt-10 max-w-2xl text-[1.05rem] leading-relaxed text-[#424245]">
            <span className="font-semibold text-[#1d1d1f]">How we stress-tested it:</span> <RichText text={map.stressTest} />
          </p>
          <StressStats />
          <div data-reveal className="mt-12">
            <MapDiagram onOpen={open} />
          </div>
        </section>

        <section id="walkthrough" tabIndex={-1} aria-labelledby="lp-walk" className={`${wrap} scroll-mt-14 pt-28 pb-10 outline-none`}>
          <TwoTone id="lp-walk" lead={label('walkthrough') + '.'} className={sectionHeading}>
            {walkthrough.intro}
          </TwoTone>
          <Walkthrough onOpen={open} />
        </section>

        <section id="sceptic" tabIndex={-1} aria-labelledby="lp-sceptic" className={`${wrap} scroll-mt-14 pt-28 pb-24 outline-none`}>
          <TwoTone id="lp-sceptic" lead={label('sceptic') + '.'} className={sectionHeading}>
            {sceptic.intro}
          </TwoTone>
          <ScepticQuestions />
        </section>

        <SourcesList />
      </main>

      <StepPager p={p} show={inWalkthrough} />

      {/* Keyed so that each card change remounts the dialog at the top. Each mount hands focus back to whatever had it
          before, so the chain of remounts ends with focus on the original opener when the dialog closes. */}
      {openId && <NodeModal key={openId} id={openId} onClose={close} onOpen={follow} back={prevId ? { id: prevId, onBack: goBack } : undefined} />}
    </div>
  );
}
