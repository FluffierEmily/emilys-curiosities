// The policy and actor detail dialog, with a sticky title and accordions.
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { FundingTable } from './Charts';
import { usePage, type DebatePair, type PlainExchange } from './page';
import { RichList, RichText } from './Rich';

function Accordion({ title, count, defaultOpen = false, children, tone = 'blue' }: { title: string; count?: number; defaultOpen?: boolean; children: ReactNode; tone?: 'blue' | 'green' }) {
  return (
    <details open={defaultOpen} className="group/acc rounded-3xl border border-blue-100 bg-white/90 open:shadow-[0_10px_30px_-18px_rgba(30,90,160,0.4)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl px-4 py-3.5 font-semibold text-slate-900 transition hover:bg-blue-50/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone === 'green' ? 'bg-green-300' : 'bg-blue-300'}`} />
        <span className="flex-1">{title}</span>
        {count !== undefined && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-100">{count}</span>}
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
  rebuttal: 'bg-blue-50 text-blue-800 ring-blue-200',
  concession: 'bg-green-50 text-green-800 ring-green-200',
};

function StatusChip({ status }: { status: string }) {
  const resolved = status === 'resolved';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
        resolved ? 'bg-blue-50 text-blue-800 ring-blue-200' : 'bg-indigo-50 text-indigo-900 ring-indigo-200'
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
    <details className="group/deb rounded-2xl bg-blue-50/60 ring-1 ring-blue-100">
      <summary className="flex cursor-pointer list-none flex-wrap items-start gap-x-3 gap-y-1.5 rounded-2xl px-4 py-3 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 basis-56 font-semibold text-slate-900">{plain?.title ?? pair.objection}</span>
        <StatusChip status={pair.status} />
        <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition-transform group-open/deb:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </summary>
      <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed">
        <div className="rounded-2xl bg-white px-3.5 py-3 ring-1 ring-green-100">
          <p className="mb-1 text-xs font-semibold text-green-800">The objection</p>
          <p>{plain ? <RichText text={plain.objection} /> : pair.argument}</p>
        </div>
        <div className="rounded-2xl bg-white px-3.5 py-3 ring-1 ring-blue-100">
          <p className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-blue-800">The answer</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${ANSWER_TONE[pair.answerType]}`}>{ANSWER_LABEL[pair.answerType]}</span>
          </p>
          <p>{plain ? <RichText text={plain.answer} /> : pair.answer}</p>
        </div>
        {plain && (
          <details className="group/full rounded-2xl bg-white/70 ring-1 ring-blue-100">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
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
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-blue-800 underline decoration-blue-300 underline-offset-2 hover:text-blue-950">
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
    <nav aria-label="Connected parts of the package" className="rounded-3xl border border-blue-100 bg-white/90 px-4 py-3 sm:px-5">
      <p className="mb-2 text-sm font-semibold text-slate-900">How it connects</p>
      <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
        {rows.map((r) => (
          <li key={r.key}>
            <button
              type="button"
              onClick={() => onOpen(r.other)}
              className="group/link flex min-h-11 w-full items-center gap-2.5 rounded-2xl bg-blue-50/70 px-3 py-2 text-left text-sm ring-1 ring-blue-100 transition hover:bg-green-50 hover:ring-green-200 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${r.dir === 'From' ? 'bg-blue-100 text-blue-900' : 'bg-indigo-100 text-indigo-900'}`}
              >
                {r.dir === 'From' ? 'Gets from' : 'Sends to'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900 group-hover/link:text-green-900">{nodeName(r.other)}</span>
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
  const { nodeView, nodeName, debateFor, flowsFor, groupLabel, fundingNode, debate: debateContent } = usePage();
  const view = nodeView(id);
  const flows = flowsFor(id);
  // On a wide screen the connections move to a side column, so the dialog can widen while its text keeps a readable measure.
  const side = flows.incoming.length + flows.outgoing.length > 0;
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
      <div aria-hidden className="absolute inset-0 bg-blue-950/30 backdrop-blur-[3px]" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-gradient-to-b from-blue-50 via-white to-green-50 shadow-2xl ring-1 ring-white sm:max-h-[88vh] sm:max-w-2xl sm:rounded-[2rem] md:max-w-3xl ${
          side ? 'lg:max-w-[64rem]' : ''
        }`}
      >
        {/* The title block stays put while the body below it scrolls. */}
        <div className="relative z-10 shrink-0 overflow-hidden border-b border-blue-100 bg-blue-50/95 px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <div className="relative flex items-start gap-3">
            <div className="min-w-0 flex-1">
              {back && (
                <button
                  type="button"
                  onClick={back.onBack}
                  className="mb-2 -ml-2 inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-sm font-semibold text-blue-800 transition hover:bg-white hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <span aria-hidden>←</span>
                  <span className="underline decoration-blue-300 underline-offset-4">Back to {nodeName(back.id)}</span>
                </button>
              )}
              <p className="mb-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                {p && <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-white">{id}</span>}
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-green-800">{p ? groupLabel[p.group] : groupLabel.actor}</span>
              </p>
              <h2 id={titleId} className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {view.name}
              </h2>
              <p className="mt-1 max-w-3xl text-slate-700">{view.tagline}</p>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow ring-1 ring-blue-100 transition hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M5.5 5.5l9 9m0-9-9 9" />
              </svg>
            </button>
          </div>
        </div>
        <div
          data-tip-boundary
          className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6 ${
            side ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start lg:gap-6' : ''
          }`}
        >
          {side && (
            <div className="mb-3 lg:sticky lg:top-0 lg:col-start-2 lg:row-start-1 lg:mb-0">
              <Connections id={id} onOpen={onOpen} />
            </div>
          )}
          <div className="space-y-3 lg:col-start-1 lg:row-start-1">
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
                  <RichList items={p.why} marker="bg-green-300" />
                </Accordion>
                <Accordion title="Alternatives considered">
                  <RichList items={p.alternatives} />
                </Accordion>
                <Accordion title="Risks" tone="green">
                  <RichList items={p.risks} marker="bg-green-300" />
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
              <Accordion title="Counterarguments" count={debate.length} tone="green">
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
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
                              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-indigo-300" />
                              {r.label}
                              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-100">{items.length}</span>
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
              Dotted words explain themselves when you hover, focus or tap them; numbered bubbles link to sources; a “?” box opens how a figure was calculated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
