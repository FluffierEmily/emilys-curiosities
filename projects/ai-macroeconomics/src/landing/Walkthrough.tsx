// one-step-at-a-time walkthrough with a "show all" list mode.
import { useState, type KeyboardEvent } from 'react';
import { walkthrough, type NodeId } from './content';
import { ChartCard } from './Charts';
import { nodeName } from './data';
import { Illustration } from './Illustrations';
import { RichText } from './Rich';

type Step = (typeof walkthrough)[number];

function StepCard({ step, index, onOpen, headingLevel = 3 }: { step: Step; index: number; onOpen: (id: NodeId) => void; headingLevel?: 3 | 4 }) {
  const H = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <article className="overflow-hidden rounded-[2rem] border border-white bg-white/90 shadow-[0_20px_50px_-26px_rgba(30,90,160,0.45)]">
      <div className="bg-gradient-to-b from-sky-50 to-white p-3 sm:p-4">
        <div className="mx-auto max-w-md">
          <Illustration visual={step.visual} />
        </div>
      </div>
      <div className="space-y-4 px-5 pt-2 pb-6 sm:px-8">
        <p className="text-xs font-semibold tracking-wide text-pink-800 uppercase">
          Step {index + 1} of {walkthrough.length}
        </p>
        <H className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{step.title}</H>
        <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
          <RichText text={step.body} />
        </p>
        {step.chart && (
          <div className="rounded-3xl bg-sky-50/70 p-4 ring-1 ring-sky-100">
            <ChartCard k={step.chart} compact />
          </div>
        )}
        {step.policies.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Open on the map:</span>
            {step.policies.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onOpen(p)}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 py-1.5 pr-3 pl-1.5 text-sm font-semibold text-sky-900 ring-1 ring-sky-200 transition hover:bg-pink-50 hover:text-pink-900 hover:ring-pink-200 focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                <span className={`rounded-full px-1.5 py-0.5 text-[0.7rem] ${p.startsWith('P') ? 'bg-sky-600 text-white' : 'bg-pink-400 text-slate-950'}`}>{p.startsWith('P') ? p : '◎'}</span>
                {nodeName(p)}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function Walkthrough({ onOpen }: { onOpen: (id: NodeId) => void }) {
  const [i, setI] = useState(0);
  const [all, setAll] = useState(false);
  const last = walkthrough.length - 1;
  const go = (n: number) => setI(Math.max(0, Math.min(last, n)));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      go(i + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };

  const btn =
    'inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-700">{all ? 'All ten steps, top to bottom.' : 'One small step at a time.'}</p>
        <button
          type="button"
          aria-pressed={all}
          onClick={() => setAll((v) => !v)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-sky-900 shadow-sm ring-1 ring-sky-200 transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          <span aria-hidden className={`relative inline-block h-5 w-9 rounded-full transition ${all ? 'bg-pink-400' : 'bg-sky-200'}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${all ? 'left-[1.15rem]' : 'left-0.5'}`} />
          </span>
          Show all steps
        </button>
      </div>

      {all ? (
        <ol className="space-y-6">
          {walkthrough.map((s, n) => (
            <li key={s.id}>
              <StepCard step={s} index={n} onOpen={onOpen} />
            </li>
          ))}
        </ol>
      ) : (
        <div role="group" aria-roledescription="stepper" aria-label="Policy walkthrough" onKeyDown={onKey} className="mx-auto max-w-2xl">
          <p aria-live="polite" className="sr-only">
            Step {i + 1} of {walkthrough.length}: {walkthrough[i].title}
          </p>
          <StepCard key={walkthrough[i].id} step={walkthrough[i]} index={i} onOpen={onOpen} />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <button type="button" className={`${btn} bg-white text-sky-900 shadow-sm ring-1 ring-sky-200 hover:bg-sky-50`} onClick={() => go(i - 1)} disabled={i === 0}>
              <span aria-hidden>←</span> Back
            </button>
            <ol className="order-first flex w-full items-center justify-center sm:order-none sm:w-auto" aria-label="Steps">
              {walkthrough.map((s, n) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(n)}
                    aria-label={`Step ${n + 1}: ${s.title}`}
                    aria-current={n === i ? 'step' : undefined}
                    className="grid h-7 w-5 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-sky-600 sm:h-8 sm:w-7"
                  >
                    <span className={`block rounded-full transition-all ${n === i ? 'h-2.5 w-2.5 scale-125 bg-pink-400 ring-2 ring-pink-200' : n < i ? 'h-2 w-2 bg-sky-500' : 'h-2 w-2 bg-sky-200'}`} />
                  </button>
                </li>
              ))}
            </ol>
            {i < last ? (
              <button type="button" className={`${btn} bg-sky-600 text-white shadow-md hover:bg-sky-700`} onClick={() => go(i + 1)}>
                Next <span aria-hidden>→</span>
              </button>
            ) : (
              <button type="button" className={`${btn} bg-pink-400 text-slate-950 shadow-md hover:bg-pink-300`} onClick={() => go(0)}>
                Start over <span aria-hidden>↺</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
