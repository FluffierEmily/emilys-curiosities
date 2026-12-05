// The walkthrough: every step in one scrolling sequence, with a few alternating layouts.
import { useEffect, useRef, type ReactNode } from 'react';
import { ChartCard, FundingTable } from './Charts';
import { Illustration } from './Illustrations';
import { prefersReducedMotion, usePage, type Layout, type Step } from './page';
import { RichList, RichText } from './Rich';

type StepProps = { step: Step; index: number; onOpen: (id: string) => void };

/** Steps without a layout in the page's `layouts` cycle through the basic three; the last step is always the summary. */
const CYCLE: Layout[] = ['left', 'right', 'center'];

function Eyebrow({ index, tone = 'pink' }: { index: number; tone?: 'pink' | 'violet' }) {
  const total = usePage().walkthrough.steps.length;
  return (
    <p className={`flex items-center gap-2 text-xs font-semibold tracking-wide uppercase ${tone === 'violet' ? 'text-violet-800' : 'text-pink-800'}`}>
      <span aria-hidden className={`grid h-7 w-7 place-items-center rounded-full text-sm tracking-normal ${tone === 'violet' ? 'bg-violet-200 text-violet-950' : 'bg-pink-200 text-slate-950'}`}>
        {index + 1}
      </span>
      Step {index + 1} of {total}
    </p>
  );
}

function Title({ step, big = false }: { step: Step; big?: boolean }) {
  return <h3 className={`font-bold tracking-tight text-balance text-slate-900 ${big ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>{step.title}</h3>;
}

function Body({ step }: { step: Step }) {
  return (
    <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
      <RichText text={step.body} />
    </p>
  );
}

function Chips({ step, onOpen, center = false }: { step: Step; onOpen: (id: string) => void; center?: boolean }) {
  const { isPolicy, nodeName } = usePage();
  if (!step.policies.length) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-slate-600">Read the details</p>
      <div className={`flex flex-wrap gap-2 ${center ? 'sm:justify-center' : ''}`}>
        {step.policies.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onOpen(p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white py-1.5 pr-3 pl-1.5 text-sm font-semibold text-sky-900 ring-1 ring-sky-200 transition hover:bg-pink-50 hover:text-pink-900 hover:ring-pink-200 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <span className={`rounded-full px-1.5 py-0.5 text-[0.7rem] ${isPolicy(p) ? 'bg-sky-600 text-white' : 'bg-pink-400 text-slate-950'}`}>{isPolicy(p) ? p : '◎'}</span>
            {nodeName(p)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Chart({ step }: { step: Step }) {
  if (!step.chart) return null;
  return (
    <div className="rounded-3xl bg-white/80 p-4 text-left ring-1 ring-sky-100 sm:p-5">
      <ChartCard k={step.chart} compact />
    </div>
  );
}

const card = 'rounded-[2rem] border border-white shadow-[0_20px_50px_-28px_rgba(30,90,160,0.45)]';

/** Illustration on the left, text on the right; the card leans left. */
function LeftStep({ step, index, onOpen }: StepProps) {
  return (
    <article className={`${card} grid items-center gap-5 bg-white/90 p-4 sm:p-6 md:mr-[8%] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8`}>
      <div className="rounded-3xl bg-gradient-to-b from-sky-50 to-white p-2">
        <Illustration visual={step.visual} />
      </div>
      <div className="space-y-4 px-1 pb-2 md:py-2">
        <Eyebrow index={index} />
        <Title step={step} />
        <Body step={step} />
        <Chart step={step} />
        <Chips step={step} onOpen={onOpen} />
      </div>
    </article>
  );
}

/** Text on the left, illustration on the right; the card leans right and has a blush tint. */
function RightStep({ step, index, onOpen }: StepProps) {
  return (
    <article className={`${card} grid items-center gap-5 bg-gradient-to-br from-pink-50 via-white to-white p-4 sm:p-6 md:ml-[8%] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8`}>
      <div className="ml-auto w-4/5 md:order-last md:w-full">
        <Illustration visual={step.visual} />
      </div>
      <div className="space-y-4 px-1 pb-2 md:py-2">
        <Eyebrow index={index} />
        <Title step={step} />
        <Body step={step} />
        <Chart step={step} />
        <Chips step={step} onOpen={onOpen} />
      </div>
    </article>
  );
}

/** A narrower, centred step with the illustration above and no card behind it. */
function CenterStep({ step, index, onOpen }: StepProps) {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-1 sm:px-4 sm:text-center">
      <div className="mx-auto w-3/4 max-w-xs overflow-hidden rounded-[1.75rem] shadow-[0_16px_40px_-24px_rgba(30,90,160,0.5)] ring-4 ring-white">
        <Illustration visual={step.visual} />
      </div>
      <div className="flex pt-2 sm:justify-center">
        <Eyebrow index={index} />
      </div>
      <Title step={step} />
      <Body step={step} />
      <Chart step={step} />
      <Chips step={step} onOpen={onOpen} center />
    </article>
  );
}

/** The funding table in its own panel, for the steps that carry it. */
function Funding({ step, tone }: { step: Step; tone: 'violet' | 'sky' }) {
  if (!step.funding) return null;
  return (
    <div className={`rounded-3xl bg-white/90 p-3 ring-1 sm:p-6 ${tone === 'violet' ? 'mt-6 ring-violet-100' : 'ring-sky-100'}`}>
      <h4 className="mb-2 font-semibold text-slate-900">Where the money comes from</h4>
      <FundingTable />
    </div>
  );
}

/** A full-width step where the chart is the star and the illustration sits small beside the text. */
function FeatureStep({ step, index, onOpen }: StepProps) {
  return (
    <article className={`${card} space-y-5 bg-gradient-to-b from-sky-100/80 via-sky-50/80 to-white p-4 sm:p-7`}>
      <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-8">
        <div className="space-y-4 px-1">
          <Eyebrow index={index} />
          <Title step={step} />
          <Body step={step} />
        </div>
        <div className="w-3/5 md:w-full">
          <Illustration visual={step.visual} />
        </div>
      </div>
      <Chart step={step} />
      <Funding step={step} tone="sky" />
      <div className="px-1">
        <Chips step={step} onOpen={onOpen} />
      </div>
    </article>
  );
}

/** The closing step: a distinct violet card with the funding table or a short list. */
function SummaryStep({ step, index, onOpen }: StepProps) {
  return (
    <article className="rounded-[2.25rem] border border-white bg-gradient-to-br from-violet-100 via-pink-50 to-sky-50 p-4 shadow-[0_24px_60px_-28px_rgba(91,33,182,0.45)] ring-1 ring-violet-200/70 sm:p-9">
      <div className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-start md:gap-10">
        <div className="space-y-4">
          <Eyebrow index={index} tone="violet" />
          <Title step={step} big />
          <Body step={step} />
        </div>
        <div className="mx-auto w-4/5 max-w-sm rounded-3xl bg-white/60 p-2 md:w-full">
          <Illustration visual={step.visual} />
        </div>
      </div>
      <Funding step={step} tone="violet" />
      {step.points && (
        <div className="mt-6 rounded-3xl bg-white/90 p-4 ring-1 ring-violet-100 sm:p-6">
          <h4 className="mb-3 font-semibold text-slate-900">{step.points.title}</h4>
          <RichList items={step.points.items} marker="bg-violet-300" />
        </div>
      )}
      <div className="mt-5">
        <Chips step={step} onOpen={onOpen} />
      </div>
    </article>
  );
}

const VIEWS: Record<Layout, (p: StepProps) => ReactNode> = {
  left: LeftStep,
  right: RightStep,
  center: CenterStep,
  feature: FeatureStep,
  summary: SummaryStep,
};

/** Fades a step in as it scrolls into view. Content stays visible if the observer never runs. */
function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
    // Anything already on screen or above it stays as it is.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = 'wait';
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = 'in';
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, []);
  return (
    <li ref={ref} className="lp-reveal">
      {children}
    </li>
  );
}

export function Walkthrough({ onOpen }: { onOpen: (id: string) => void }) {
  const { steps, layouts } = usePage().walkthrough;
  const layoutOf = (step: Step, i: number): Layout => (i === steps.length - 1 ? 'summary' : (layouts[step.id] ?? CYCLE[i % CYCLE.length]));
  return (
    <ol className="space-y-12 sm:space-y-16" aria-label="Policy walkthrough">
      {steps.map((s, n) => {
        const View = VIEWS[layoutOf(s, n)];
        return (
          <Reveal key={s.id}>
            <View step={s} index={n} onOpen={onOpen} />
          </Reveal>
        );
      })}
    </ol>
  );
}
