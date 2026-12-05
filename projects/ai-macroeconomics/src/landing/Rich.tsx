// Rich text with glossary tooltips and citation markers, plus the shared tooltip machinery.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { usePage, type Rich } from './page';

type Placement = { left: number; width: number; above: boolean; top?: number; bottom?: number };

/** Width kept clear for the fixed progress track on the left (see ScrollTrack). */
const trackClearance = (vw: number) => (vw < 640 ? 44 : 64);

/**
 * Places a popover in viewport coordinates, centred on its trigger but clamped inside the
 * nearest [data-tip-boundary] (the dialog body) or the viewport right of the progress track.
 */
function place(trigger: HTMLElement, maxWidth: number, estHeight: number): Placement {
  const boundary = trigger.closest('[data-tip-boundary]')?.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = document.documentElement.clientHeight || window.innerHeight;
  const left0 = Math.max(boundary?.left ?? trackClearance(vw), 0);
  const right0 = Math.min(boundary?.right ?? vw, vw);
  const top0 = Math.max(boundary?.top ?? 0, 0);
  const r = trigger.getBoundingClientRect();
  const width = Math.max(160, Math.min(maxWidth, right0 - left0 - 16));
  const ideal = r.left + r.width / 2 - width / 2;
  const left = Math.max(left0 + 8, Math.min(ideal, right0 - width - 8));
  const above = r.top - top0 > estHeight;
  return above ? { left, width, above, bottom: vh - r.top } : { left, width, above, top: r.bottom };
}

const TABBABLE = 'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]';

/** Moves focus to the next tabbable element after `el` in its dialog or the page, skipping tooltips. */
function focusAfter(el: HTMLElement) {
  const scope = el.closest('[role=dialog]') ?? document.body;
  const all = Array.from(scope.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (x) => x.tabIndex >= 0 && !x.closest('[data-tip]') && (x.checkVisibility?.({ visibilityProperty: true }) ?? true),
  );
  const next = all[all.indexOf(el) + 1] ?? all[0];
  next?.focus();
}

/**
 * Shared open/close state for a popover anchored to a trigger and rendered in a portal, so it is
 * never clipped by scrolling containers and always sits above the progress track.
 * Mouse hover opens it, tapping pins it; tapping elsewhere, Esc, or scrolling the page away closes it.
 */
function usePopover<T extends HTMLElement = HTMLElement>(maxWidth: number, estHeight: number) {
  const anchor = useRef<T>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<Placement>({ left: 0, width: maxWidth, above: true, bottom: 0 });
  const [host, setHost] = useState<HTMLElement | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    // Inside the dialog the popover joins the dialog's subtree, so aria-modal does not hide it.
    setHost((anchor.current?.closest('[role=dialog]') as HTMLElement | null) ?? document.body);
  }, []);

  const reposition = useCallback(() => {
    if (anchor.current) setPos(place(anchor.current, maxWidth, estHeight));
  }, [maxWidth, estHeight]);

  const show = useCallback(() => {
    window.clearTimeout(timer.current);
    reposition();
    setOpen(true);
  }, [reposition]);
  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(false);
    setPinned(false);
  }, []);
  const pin = useCallback(() => {
    show();
    setPinned(true);
  }, [show]);
  /** Closes after a short delay, so the pointer can cross the gap into the popover. */
  const hideSoon = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 140);
  }, []);
  const keep = useCallback(() => window.clearTimeout(timer.current), []);
  const contains = useCallback((n: EventTarget | null) => !!n && (!!anchor.current?.contains(n as Node) || !!tip.current?.contains(n as Node)), []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const y0 = window.scrollY;
    const onScroll = () => {
      if (pinned && Math.abs(window.scrollY - y0) > 80) hide();
      else reposition();
    };
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', reposition);
    };
  }, [open, pinned, hide, reposition]);

  useEffect(() => {
    if (!pinned) return;
    const onDown = (e: PointerEvent) => {
      if (!contains(e.target)) hide();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [pinned, contains, hide]);

  return { anchorRef: anchor, tipRef: tip, open, pinned, pos, host, show, hide, pin, hideSoon, keep, contains };
}

type PopoverState = ReturnType<typeof usePopover>;

/** The floating part of a popover, in a portal on the page or dialog. */
function Popover({
  p,
  tipRef,
  id,
  decorative = false,
  children,
}: {
  p: Omit<PopoverState, 'anchorRef' | 'tipRef'>;
  tipRef: PopoverState['tipRef'];
  id?: string;
  decorative?: boolean;
  children: ReactNode;
}) {
  const { host, pos, open, pinned, keep, hideSoon } = p;
  if (!host) return null;
  return createPortal(
    <span
      ref={tipRef}
      id={id}
      role={decorative ? undefined : 'tooltip'}
      aria-hidden={decorative || undefined}
      data-tip
      onPointerEnter={keep}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !pinned) hideSoon();
      }}
      className={`fixed z-[1000] block transition-[opacity,translate] duration-150 motion-reduce:transition-none ${pos.above ? 'pb-2' : 'pt-2'} ${
        open ? 'visible translate-y-0 opacity-100' : `pointer-events-none invisible opacity-0 ${pos.above ? 'translate-y-1' : '-translate-y-1'}`
      }`}
      style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }}
    >
      {children}
    </span>,
    host,
  );
}

/**
 * A button that explains itself in a tooltip: hover on desktop, keyboard focus, or tap to pin.
 * If the tooltip holds a link, Tab moves into it and on past the trigger.
 */
export function InfoTip({
  label,
  tip,
  className,
  width = 288,
  estHeight = 190,
  children,
}: {
  /** Accessible name, when the visible text is not enough on its own. */
  label?: string;
  tip: ReactNode;
  className: string;
  width?: number;
  estHeight?: number;
  children: ReactNode;
}) {
  const tipId = useId();
  const { anchorRef, tipRef, ...p } = usePopover<HTMLButtonElement>(width, estHeight);
  const link = () => tipRef.current?.querySelector<HTMLElement>('a[href]') ?? null;

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && p.open) {
      e.stopPropagation();
      p.hide();
    } else if (e.key === 'Tab' && !e.shiftKey && p.open && link()) {
      e.preventDefault();
      e.stopPropagation();
      link()!.focus();
    }
  };
  const onTipKey = (e: KeyboardEvent) => {
    const trigger = anchorRef.current;
    if (!trigger) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      p.hide();
      trigger.focus();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) trigger.focus();
      else {
        p.hide();
        focusAfter(trigger);
      }
    }
  };

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        aria-label={label}
        aria-describedby={tipId}
        className={className}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') p.show();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse' && !p.pinned) p.hideSoon();
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) p.show();
        }}
        onBlur={(e) => {
          if (!p.contains(e.relatedTarget)) p.hide();
        }}
        onClick={() => {
          if (p.pinned) p.hide();
          else p.pin();
        }}
        onKeyDown={onTriggerKey}
      >
        {children}
      </button>
      <Popover p={p} tipRef={tipRef} id={tipId}>
        <span
          onKeyDown={onTipKey}
          onBlur={(e) => {
            if (!p.contains(e.relatedTarget)) p.hide();
          }}
          className="block rounded-2xl border border-sky-100 bg-white px-4 py-3 text-left text-sm leading-relaxed font-normal text-slate-700 normal-case shadow-[0_18px_40px_-14px_rgba(30,64,120,0.35)]"
        >
          {tip}
        </span>
      </Popover>
    </>
  );
}

export function Term({ id, children }: { id: string; children: ReactNode }) {
  const { glossary, sources } = usePage();
  const g = glossary[id];
  if (!g) return <>{children}</>;
  const src = g.source ? sources[g.source] : undefined;
  return (
    <InfoTip
      className="cursor-help rounded-md px-0.5 font-medium text-sky-900 underline decoration-sky-500 decoration-dotted decoration-2 underline-offset-[5px] transition-colors hover:bg-sky-100 focus-visible:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600"
      tip={
        <>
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
              className="mt-2 block text-xs font-medium text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950"
            >
              Source: {src.label} ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </>
      }
    >
      {children}
    </InfoTip>
  );
}

/**
 * A numbered source bubble. With a mouse, hovering previews the source and a click opens it.
 * On touch, the first tap shows the preview with an "Open source" link; a second tap opens it.
 */
export function Cite({ id }: { id: string }) {
  const { sources, sourceNumber } = usePage();
  const s = sources[id];
  const n = sourceNumber(id);
  const { anchorRef, tipRef, ...p } = usePopover<HTMLAnchorElement>(260, 130);
  const pointer = useRef('mouse');

  return (
    <span className="relative -top-[0.45em] ml-0.5 inline-block align-baseline leading-none">
      <a
        ref={anchorRef}
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source ${n}: ${s.label} (opens in a new tab)`}
        // The ::before pad grows the tap target to about 35px without changing the bubble's size.
        className="relative inline-flex h-[1.2rem] min-w-[1.2rem] items-center justify-center rounded-full bg-pink-100 px-1 text-[0.68rem] font-semibold text-pink-800 ring-1 ring-pink-200 transition before:absolute before:-inset-2 before:content-[''] hover:bg-pink-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pink-600"
        onPointerDown={(e) => {
          pointer.current = e.pointerType;
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') p.show();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse' && !p.pinned) p.hideSoon();
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) p.show();
        }}
        onBlur={(e) => {
          if (!p.contains(e.relatedTarget)) p.hide();
        }}
        onClick={(e) => {
          // e.detail is 0 for keyboard activation, which always follows the link.
          if (e.detail !== 0 && pointer.current !== 'mouse' && !p.pinned) {
            e.preventDefault();
            p.pin();
          } else p.hide();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && p.open) {
            e.stopPropagation();
            p.hide();
          }
        }}
      >
        {n}
      </a>
      <Popover p={p} tipRef={tipRef} decorative>
        <span className="block rounded-xl bg-slate-800 px-3 py-2 text-left text-xs leading-snug font-medium text-white shadow-lg">
          <span className="block">
            <span className="text-pink-200">Source {n}:</span> {s.label}
          </span>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            onClick={p.hide}
            className="mt-1.5 inline-flex min-h-8 items-center rounded-full bg-white/15 px-3 font-semibold text-white underline-offset-2 hover:bg-white/25 hover:underline"
          >
            Open source ↗
          </a>
        </span>
      </Popover>
    </span>
  );
}

/** Renders a rich string: text, glossary terms and citations. */
export function RichText({ text }: { text: Rich }) {
  const { parse } = usePage();
  return (
    <>
      {parse(text).map((seg, i) => {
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

export function SourceLink({ id, prefix = 'Source:' }: { id: string; prefix?: string }) {
  const s = usePage().sources[id];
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
