// rich text with glossary tooltips and citation markers.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { glossary, parseRich, sources, type Rich, type SourceId } from './content';
import { sourceNumber } from './data';

type Placement = { left: number; width: number; above: boolean };

/** Places a popover centred on its trigger but clamped inside the nearest [data-tip-boundary] or the viewport. */
function place(trigger: HTMLElement, maxWidth: number): Placement {
  const boundary = trigger.closest('[data-tip-boundary]')?.getBoundingClientRect();
  const left0 = Math.max(boundary?.left ?? 0, 0);
  const right0 = Math.min(boundary?.right ?? window.innerWidth, window.innerWidth);
  const top0 = Math.max(boundary?.top ?? 0, 0);
  const r = trigger.getBoundingClientRect();
  const width = Math.min(maxWidth, right0 - left0 - 16);
  const ideal = r.left + r.width / 2 - width / 2;
  const clamped = Math.min(Math.max(ideal, left0 + 8), right0 - width - 8);
  return { left: clamped - r.left, width, above: r.top - top0 > 190 };
}

const tipShell = (open: boolean, above: boolean) =>
  `absolute z-50 ${above ? 'bottom-full pb-2' : 'top-full pt-2'} transition duration-150 ${
    open ? 'visible translate-y-0 opacity-100' : `invisible opacity-0 ${above ? 'translate-y-1' : '-translate-y-1'}`
  }`;

export function Term({ id, children }: { id: string; children: ReactNode }) {
  const g = glossary[id];
  const ref = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<Placement>({ left: 0, width: 288, above: true });

  useEffect(() => {
    if (!pinned) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };
    const y0 = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) < 80) return;
      setOpen(false);
      setPinned(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pinned]);

  if (!g) return <>{children}</>;

  const show = () => {
    if (ref.current) setPos(place(ref.current, 288));
    setOpen(true);
  };
  const hide = () => {
    setOpen(false);
    setPinned(false);
  };
  const src = g.source ? sources[g.source] : undefined;

  return (
    <span
      ref={ref}
      className="relative"
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !pinned) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-describedby={tipId}
        className="cursor-help rounded-md px-0.5 font-medium text-sky-900 underline decoration-sky-500 decoration-dotted decoration-2 underline-offset-[5px] transition-colors hover:bg-sky-100 focus-visible:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') show();
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) show();
        }}
        onBlur={(e) => {
          if (!ref.current?.contains(e.relatedTarget as Node | null)) hide();
        }}
        onClick={() => {
          if (pinned) hide();
          else {
            show();
            setPinned(true);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            hide();
          }
        }}
      >
        {children}
      </button>
      <span role="tooltip" id={tipId} className={tipShell(open, pos.above)} style={{ left: pos.left, width: pos.width }}>
        <span className="block rounded-2xl border border-sky-100 bg-white px-4 py-3 text-left text-sm leading-relaxed font-normal text-slate-700 shadow-[0_18px_40px_-14px_rgba(30,64,120,0.35)]">
          <span className="mb-1 flex items-center gap-1.5 font-semibold text-slate-900">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-pink-300" />
            {g.term}
          </span>
          <span className="block">{g.definition}</span>
          {src && (
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="mt-2 block text-xs font-medium text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950"
            >
              Source: {src.label} ↗
            </a>
          )}
        </span>
      </span>
    </span>
  );
}

export function Cite({ id }: { id: SourceId }) {
  const s = sources[id];
  const n = sourceNumber(id);
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Placement>({ left: 0, width: 240, above: true });
  const show = () => {
    if (ref.current) setPos(place(ref.current, 240));
    setOpen(true);
  };
  return (
    <span ref={ref} className="relative -top-[0.45em] ml-0.5 inline-block align-baseline leading-none">
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source ${n}: ${s.label} (opens in a new tab)`}
        className="inline-flex h-[1.2rem] min-w-[1.2rem] items-center justify-center rounded-full bg-pink-100 px-1 text-[0.68rem] font-semibold text-pink-800 ring-1 ring-pink-200 transition hover:bg-pink-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pink-600"
        onPointerEnter={show}
        onPointerLeave={() => setOpen(false)}
        onFocus={show}
        onBlur={() => setOpen(false)}
      >
        {n}
      </a>
      <span aria-hidden className={tipShell(open, pos.above)} style={{ left: pos.left, width: pos.width }}>
        <span className="block rounded-xl bg-slate-800 px-3 py-2 text-left text-xs leading-snug font-medium text-white shadow-lg">
          {s.label} <span className="text-pink-200">↗</span>
        </span>
      </span>
    </span>
  );
}

/** Renders a rich string: text, glossary terms and citations. */
export function RichText({ text }: { text: Rich }) {
  return (
    <>
      {parseRich(text).map((seg, i) => {
        if (seg.kind === 'text') return <span key={i}>{seg.text}</span>;
        if (seg.kind === 'term')
          return (
            <Term key={i} id={seg.id}>
              {seg.text}
            </Term>
          );
        return <Cite key={i} id={seg.id} />;
      })}
    </>
  );
}

export function RichList({ items, marker = 'bg-sky-300' }: { items: Rich[]; marker?: string }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 leading-relaxed">
          <span aria-hidden className={`mt-[0.6em] h-2 w-2 shrink-0 rounded-full ${marker}`} />
          <span>
            <RichText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SourceLink({ id, prefix = 'Source:' }: { id: SourceId; prefix?: string }) {
  const s = sources[id];
  return (
    <p className="text-xs text-slate-600">
      {prefix}{' '}
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950"
      >
        {s.label}
        <span className="sr-only"> (opens in a new tab)</span> ↗
      </a>
    </p>
  );
}
