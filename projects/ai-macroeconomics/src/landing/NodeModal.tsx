// The policy and actor detail dialog, with a sticky title and accordions.
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { FundingTable } from './Charts';
import { usePage, type DebatePair, type PlainExchange } from './page';
import { RichList, RichText } from './Rich';

function Accordion({ title, count, defaultOpen = false, children, tone = 'sky' }: { title: string; count?: number; defaultOpen?: boolean; children: ReactNode; tone?: 'sky' | 'pink' }) {
  return (
    <details open={defaultOpen} className="group/acc rounded-3xl border border-sky-100 bg-white/90 open:shadow-[0_10px_30px_-18px_rgba(30,90,160,0.4)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl px-4 py-3.5 font-semibold text-slate-900 transition hover:bg-sky-50/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-600 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone === 'pink' ? 'bg-pink-300' : 'bg-sky-300'}`} />
        <span className="flex-1">{title}</span>
        {count !== undefined && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-800 ring-1 ring-sky-100">{count}</span>}
        <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open/acc:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </summary>
      <div className="px-4 pb-4 text-[0.95rem] text-slate-700 sm:px-5">{children}</div>
    </details>
  );
}

const ANSWER_TONE: Record<DebatePair['answerType'], string> = {
  fix: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  rebuttal: 'bg-sky-50 text-sky-800 ring-sky-200',
  concession: 'bg-pink-50 text-pink-800 ring-pink-200',
};

function StatusChip({ status }: { status: string }) {
  const resolved = status === 'resolved';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
        resolved ? 'bg-sky-50 text-sky-800 ring-sky-200' : 'bg-violet-50 text-violet-900 ring-violet-200'
      }`}
    >
      <span aria-hidden>{resolved ? '✓' : '◐'}</span>
      {resolved ? 'Resolved' : status === 'accepted-limitation' ? 'Accepted limitation' : status}
    </span>
  );
}

const ANSWER_LABEL: Record<DebatePair['answerType'], string> = { fix: 'Changed the design', rebuttal: 'Pushed back', concession: 'Conceded' };

function DebateItem({ pair }: { pair: DebatePair }) {
  const plain: PlainExchange | undefined = usePage().debate.plain[pair.id];
  return (
    <details className="group/deb rounded-2xl bg-sky-50/60 ring-1 ring-sky-100">
      <summary className="flex cursor-pointer list-none flex-wrap items-start gap-x-3 gap-y-1.5 rounded-2xl px-4 py-3 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-600 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 basis-56 font-semibold text-slate-900">{plain?.title ?? pair.objection}</span>
        <StatusChip status={pair.status} />
        <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition-transform group-open/deb:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </summary>
      <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed">
        <div className="rounded-2xl bg-white px-3.5 py-3 ring-1 ring-pink-100">
          <p className="mb-1 text-xs font-semibold text-pink-800">The objection</p>
          <p>{plain ? <RichText text={plain.objection} /> : pair.argument}</p>
        </div>
        <div className="rounded-2xl bg-white px-3.5 py-3 ring-1 ring-sky-100">
          <p className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-sky-800">The answer</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${ANSWER_TONE[pair.answerType]}`}>{ANSWER_LABEL[pair.answerType]}</span>
          </p>
          <p>{plain ? <RichText text={plain.answer} /> : pair.answer}</p>
        </div>
        {plain && (
          <details className="group/full rounded-2xl bg-white/70 ring-1 ring-sky-100">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-sky-900 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-600 [&::-webkit-details-marker]:hidden">
              <svg aria-hidden viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0 transition-transform group-open/full:rotate-90" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="m7.5 5 5 5-5 5" />
              </svg>
              Read the full exchange
            </summary>
            <div className="space-y-3 px-3.5 pb-3.5 text-[0.82rem] text-slate-700">
              <p className="text-xs font-medium tracking-wide text-slate-600 uppercase">
                Round {pair.round} · {pair.severity} objection
              </p>
              <div>
                <p className="mb-1 font-semibold text-slate-900">{pair.objection}</p>
                <p>{pair.argument}</p>
              </div>
              <div>
                <p className="mb-1 font-semibold text-slate-900">
                  <span className="sr-only">Answer: </span>
                  {pair.answerTitle}
                </p>
                <p>{pair.answer}</p>
              </div>
              <Evidence pair={pair} />
            </div>
          </details>
        )}
        {!plain && <Evidence pair={pair} />}
      </div>
    </details>
  );
}

function Evidence({ pair }: { pair: DebatePair }) {
  const links = pair.evidence.filter((e) => e.url);
  if (!links.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-slate-700">Evidence cited in the debate</p>
      <ul className="space-y-1 text-xs">
        {links.map((e, i) => (
          <li key={i}>
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950">
              {e.claim}
              <span className="sr-only"> (opens in a new tab)</span> ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Links to the nodes this one sends to or receives from. Each opens that node's details in place of this one. */
function Connections({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const { flowsFor, nodeName } = usePage();
  const { incoming, outgoing } = flowsFor(id);
  if (!incoming.length && !outgoing.length) return null;
  const rows = [
    ...incoming.map((f) => ({ key: `in-${f.from}-${f.label}`, dir: 'From' as const, other: f.from, label: f.label })),
    ...outgoing.map((f) => ({ key: `out-${f.to}-${f.label}`, dir: 'To' as const, other: f.to, label: f.label })),
  ];
  return (
    <nav aria-label="Connected parts of the package" className="rounded-3xl border border-sky-100 bg-white/90 px-4 py-3 sm:px-5">
      <p className="mb-2 text-sm font-semibold text-slate-900">How it connects</p>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={r.key}>
            <button
              type="button"
              onClick={() => onOpen(r.other)}
              className="group/link flex min-h-11 w-full items-center gap-2.5 rounded-2xl bg-sky-50/70 px-3 py-2 text-left text-sm ring-1 ring-sky-100 transition hover:bg-pink-50 hover:ring-pink-200 focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${r.dir === 'From' ? 'bg-sky-100 text-sky-900' : 'bg-violet-100 text-violet-900'}`}
              >
                {r.dir === 'From' ? 'Gets from' : 'Sends to'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900 group-hover/link:text-pink-900">{nodeName(r.other)}</span>
                <span className="block text-xs text-slate-600">{r.label}</span>
              </span>
              <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover/link:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="m7.5 5 5 5-5 5" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * `onOpen` follows a connection to another node; `back` is set while browsing through connections
 * and returns to the card the visitor came from.
 */
export function NodeModal({
  id,
  onClose,
  onOpen,
  back,
}: {
  id: string;
  onClose: () => void;
  onOpen: (id: string) => void;
  back?: { id: string; onBack: () => void };
}) {
  const { nodeView, nodeName, debateFor, groupLabel, fundingNode, debate: debateContent } = usePage();
  const view = nodeView(id);
  const debate = debateFor(id);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const p = view.policy;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const focusables = Array.from(
        panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.tabIndex >= 0 && (el.checkVisibility?.({ visibilityProperty: true }) ?? el.offsetParent !== null));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[900] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div aria-hidden className="absolute inset-0 bg-sky-950/30 backdrop-blur-[3px]" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-gradient-to-b from-sky-50 via-white to-pink-50 shadow-2xl ring-1 ring-white sm:max-h-[88vh] sm:rounded-[2rem]"
      >
        {/* The title block stays put while the body below it scrolls. */}
        <div className="relative z-10 shrink-0 overflow-hidden border-b border-sky-100 bg-sky-50/95 px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <svg aria-hidden viewBox="0 0 200 60" className="pointer-events-none absolute -top-2 right-10 w-44 opacity-70">
            <path d="M30 45a14 14 0 0 1 4-27 20 20 0 0 1 38-6 16 16 0 0 1 26 13 11 11 0 0 1-2 20Z" fill="#fff" />
            <path d="M120 50a10 10 0 0 1 3-19 14 14 0 0 1 27-4 11 11 0 0 1 18 9 8 8 0 0 1-1 14Z" fill="#fde7f1" />
          </svg>
          <div className="relative flex items-start gap-3">
            <div className="min-w-0 flex-1">
              {back && (
                <button
                  type="button"
                  onClick={back.onBack}
                  className="mb-2 -ml-2 inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-sm font-semibold text-sky-800 transition hover:bg-white hover:text-sky-950 focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <span aria-hidden>←</span>
                  <span className="underline decoration-sky-300 underline-offset-4">Back to {nodeName(back.id)}</span>
                </button>
              )}
              <p className="mb-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                {p && <span className="rounded-full bg-sky-600 px-2.5 py-0.5 text-white">{id}</span>}
                <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-pink-800">{p ? groupLabel[p.group] : groupLabel.actor}</span>
              </p>
              <h2 id={titleId} className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {view.name}
              </h2>
              <p className="mt-1 text-slate-700">{view.tagline}</p>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow ring-1 ring-sky-100 transition hover:bg-pink-50 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M5.5 5.5l9 9m0-9-9 9" />
              </svg>
            </button>
          </div>
        </div>
        <div data-tip-boundary className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
          <Connections id={id} onOpen={onOpen} />
          {p ? (
            <>
              <Accordion title="What it does" defaultOpen>
                <RichList items={p.design} />
              </Accordion>
              {p.more?.map((m) => (
                <Accordion key={m.title} title={m.title}>
                  <RichList items={m.items} />
                </Accordion>
              ))}
              <Accordion title="Why">
                <RichList items={p.why} marker="bg-pink-300" />
              </Accordion>
              <Accordion title="Alternatives considered">
                <RichList items={p.alternatives} />
              </Accordion>
              <Accordion title="Risks" tone="pink">
                <RichList items={p.risks} marker="bg-pink-300" />
              </Accordion>
            </>
          ) : (
            <Accordion title="Why it matters" defaultOpen>
              <RichList items={view.why} />
            </Accordion>
          )}
          {id === fundingNode && (
            <Accordion title="Where the money comes from">
              <FundingTable />
            </Accordion>
          )}
          {debate.length ? (
            <Accordion title="Counterarguments" count={debate.length} tone="pink">
              <div className="space-y-2.5">
                <p className="text-sm text-slate-600">
                  While stress-testing the package, we argued against this {p ? 'policy' : 'part of the system'}. Each objection below comes with the answer it got, in plain words first; the full exchange is inside.
                </p>
                {debateContent.reviews.length > 1
                  ? debateContent.reviews.map((r, i) => {
                      const items = debate.filter((d) => d.review === i);
                      if (!items.length) return null;
                      return (
                        <section key={r.label} aria-label={r.label} className="space-y-2.5 pt-1">
                          <h3 className="flex items-center gap-2 text-sm font-semibold text-violet-900">
                            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-violet-300" />
                            {r.label}
                            <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800 ring-1 ring-violet-100">{items.length}</span>
                          </h3>
                          {items.map((d) => (
                            <DebateItem key={d.id} pair={d} />
                          ))}
                        </section>
                      );
                    })
                  : debate.map((d) => <DebateItem key={d.id} pair={d} />)}
              </div>
            </Accordion>
          ) : (
            <p className="px-1 text-sm text-slate-600">No objections in the stress test targeted this directly.</p>
          )}
          <p className="px-1 pt-1 text-xs text-slate-600">
            Dotted words explain themselves when you hover, focus or tap them; numbered bubbles link to sources.
          </p>
        </div>
      </div>
    </div>
  );
}
