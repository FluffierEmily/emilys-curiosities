// The calculation marker and the dialog it opens, which lays out how a figure was calculated.
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { HIT_PAD, MARKER_WRAP } from './marker';
import { usePage, type Calculation, type LabelledFigure, type Source } from './page';

const KIND: Record<Calculation['kind'], string> = {
  arithmetic: 'Arithmetic on published figures',
  model: 'Output of the project’s cost model',
  stated: 'Stated in the proposal without a derivation',
};

const FOCUSABLE = 'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function RefLink({ s, prefix }: { s: Source; prefix?: string }) {
  return (
    <a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-blue-800 underline decoration-blue-300 underline-offset-2 hover:text-blue-950"
    >
      {prefix}
      {s.label}
      <span className="sr-only"> (opens in a new tab)</span> ↗
    </a>
  );
}

/** A label and its figure in one element, label first, so the figure never wraps away from it. */
function Figure({ f }: { f: LabelledFigure }) {
  return (
    <span data-figure>
      <span className="text-[#424245]">{f.label}</span> <span className="font-semibold whitespace-nowrap text-[#1d1d1f] tabular-nums">{f.value}</span>
    </span>
  );
}

/**
 * The calculation dialog. It sits in a portal on <body>, above the map dialog, and traps focus while open.
 * Esc and Tab are handled on the panel and stopped there, so a map dialog underneath neither closes nor takes focus back;
 * its scroll lock is kept, because this dialog restores the page's overflow to what it found.
 */
export function CalcModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { calculations, sources, modelLines } = usePage();
  const c = calculations[id];
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    closeBtn.current?.focus();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    // Keys pressed while focus has left the panel (say, after a click on the backdrop) still reach this dialog first.
    const onKey = (e: KeyboardEvent) => {
      if (panel.current?.contains(e.target as Node)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        closeBtn.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      html.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panel.current) return;
    e.stopPropagation();
    const all = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.tabIndex >= 0);
    if (!all.length) return;
    const [first, last] = [all[0], all[all.length - 1]];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!c) return null;
  const ref = (i: Calculation['inputs'][number]) => (i.source ? sources[i.source] : i.model ? modelLines[i.model] : undefined);

  return createPortal(
    // Clicks stop here, so they never reach a card or dialog the marker sits in.
    <div className="fixed inset-0 z-[950] flex items-end justify-center p-0 sm:items-center sm:p-6" onClick={(e) => e.stopPropagation()}>
      <div aria-hidden className="absolute inset-0 bg-blue-950/30 backdrop-blur-[3px]" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-calc-dialog
        onKeyDown={onKeyDown}
        className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl ring-1 ring-black/5 sm:max-h-[88vh] sm:max-w-xl sm:rounded-[2rem] md:max-w-2xl lg:max-w-3xl xl:max-w-[52rem]"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-black/5 px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <div className="min-w-0 flex-1">
            <p className="mb-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-900 ring-1 ring-indigo-100">How it was calculated</span>
              <span className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 text-[#424245]">{KIND[c.kind]}</span>
            </p>
            <h2 id={titleId} className="text-lg font-bold tracking-tight text-[#1d1d1f] sm:text-xl">
              {c.title}
            </h2>
            <p className={`lp-grad mt-1 leading-tight font-bold tracking-[-0.03em] ${c.result.length > 40 ? 'text-[1.4rem] sm:text-[1.6rem]' : 'text-[1.9rem]'}`}>{c.result}</p>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow ring-1 ring-black/10 transition hover:bg-[#f5f5f7] focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M5.5 5.5l9 9m0-9-9 9" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[0.92rem] leading-relaxed text-[#424245] sm:px-7 sm:pb-6">
          {c.method && <p>{c.method}</p>}
          {c.inputs.length > 0 && (
            <section aria-labelledby={`${titleId}-in`}>
              <h3 id={`${titleId}-in`} className="mb-2 text-sm font-semibold text-[#1d1d1f]">
                {c.kind === 'stated' ? 'Where it is stated' : 'Inputs'}
              </h3>
              <ul className="space-y-2.5">
                {c.inputs.map((i) => {
                  const s = ref(i);
                  return (
                    <li key={i.label} data-calc-input className="rounded-2xl bg-[#f5f5f7] px-3.5 py-2.5">
                      {i.parts ? (
                        <>
                          <span className="block text-[#1d1d1f]">{i.label}</span>
                          {/* Each figure stays with its own label; the pairs wrap as wholes. */}
                          <span className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5">
                            {i.parts.map((f) => (
                              <Figure key={f.label} f={f} />
                            ))}
                          </span>
                        </>
                      ) : (
                        <span data-figure className="block">
                          <span className="text-[#1d1d1f]">{i.label}:</span> <span className="font-semibold text-[#1d1d1f] tabular-nums">{i.value}</span>
                        </span>
                      )}
                      {s && (
                        <span className="mt-0.5 block text-xs">
                          <RefLink s={s} prefix={i.model ? 'Model: ' : 'Source: '} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {c.steps.length > 0 && (
            <section aria-labelledby={`${titleId}-steps`}>
              <h3 id={`${titleId}-steps`} className="mb-2 text-sm font-semibold text-[#1d1d1f]">
                Steps
              </h3>
              <ol className="space-y-1.5">
                {c.steps.map((s, n) => (
                  <li key={n} className="flex gap-3">
                    <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-50 text-[0.7rem] font-semibold text-indigo-900">
                      {n + 1}
                    </span>
                    <span className="tabular-nums">{s}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {c.assumptions && (
            <section aria-labelledby={`${titleId}-as`}>
              <h3 id={`${titleId}-as`} className="mb-2 text-sm font-semibold text-[#1d1d1f]">
                What drives it
              </h3>
              <ul className="list-disc space-y-1 pl-5">
                {c.assumptions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </section>
          )}
          {(c.output || c.code) && (
            <ul className="space-y-1 text-xs">
              {c.output && (
                <li>
                  <RefLink s={modelLines[c.output]} prefix="Model output: " />
                </li>
              )}
              {c.code?.map((k) => (
                <li key={k}>
                  <RefLink s={modelLines[k]} prefix="Code: " />
                </li>
              ))}
            </ul>
          )}
          {c.note && <p className="text-sm text-[#6e6e73]">{c.note}</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * The marker after a calculated figure: a small indigo square with a question mark, unlike the round green
 * citation bubble. It opens the calculation dialog; closing the dialog returns focus here.
 * With `label`, it shows that text beside the square (used under charts and tables).
 */
export function CalcMarker({ id, label }: { id: string; label?: string }) {
  const { calculations } = usePage();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    btn.current?.focus({ preventScroll: true });
  }, []);
  const c = calculations[id];
  if (!c) return null;
  const sign = (
    <span
      aria-hidden
      className="inline-flex h-[1.2rem] w-[1.2rem] items-center justify-center rounded-[0.3rem] bg-indigo-50 text-[0.8rem] leading-none font-bold text-indigo-800 ring-1 ring-indigo-200"
    >
      ?
    </span>
  );
  return (
    <>
      {label ? (
        <button
          ref={btn}
          type="button"
          data-calc={id}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg text-xs font-medium text-indigo-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
        >
          {sign}
          {label}
        </button>
      ) : (
        <span data-marker className={MARKER_WRAP}>
          <button
            ref={btn}
            type="button"
            data-calc={id}
            aria-haspopup="dialog"
            aria-label={`How this figure was calculated: ${c.title}`}
            // The ::before pad grows the tap target without changing the marker's size.
            className={`relative inline-flex rounded-[0.3rem] transition ${HIT_PAD} hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600`}
            onClick={() => setOpen(true)}
          >
            {sign}
          </button>
        </span>
      )}
      {open && <CalcModal id={id} onClose={close} />}
    </>
  );
}
