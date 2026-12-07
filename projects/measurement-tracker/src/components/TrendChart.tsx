import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { dayFromNumber, dayNumber, formatDay } from '../data/dates';
import type { Entry } from '../data/store';
import { formatNumber, toDisplay, unitLabel, type Quantity, type UnitSystem } from '../data/units';

interface Props {
  title: string;
  entries: Entry[];
  quantity: Quantity;
  units: UnitSystem;
}

const HEIGHT = 220;
const PAD = { top: 16, right: 16, bottom: 28, left: 44 };
const PRESETS = [
  { label: '1M', days: 30 },
  { label: '3M', days: 91 },
  { label: '1Y', days: 365 },
];

/** Measures the available width, then draws the chart. Entries arrive newest first. */
export function TrendChart(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(el.clientWidth, 240));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-w-0">
      {props.entries.length < 2 ? (
        <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Add one more measurement to see a trend.
        </div>
      ) : (
        <Chart {...props} width={width} />
      )}
    </div>
  );
}

type Range = [number, number];

type Gesture =
  | { kind: 'drag'; startX: number; from: Range; moved: boolean }
  | { kind: 'pinch'; distance: number; from: Range; anchor: number };

/**
 * A line over time that zooms: scroll or pinch to zoom, drag to pan, or pick a range.
 * Hover, tap or drag (when not zoomed) to read a point. The y axis fits whatever is in view.
 */
function Chart({ title, entries, quantity, units, width }: Props & { width: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const clipId = `clip-${useId().replace(/[^\w-]/g, '')}`;
  const [active, setActive] = useState<number | null>(null);
  /** The visible stretch of time in day numbers, or null for everything. */
  const [view, setView] = useState<Range | null>(null);
  const pointers = useRef(new Map<number, number>());
  const gesture = useRef<Gesture | null>(null);

  const points = [...entries].reverse().map((entry, index) => ({
    entry,
    index,
    day: dayNumber(entry.date),
    y: toDisplay(entry.value, quantity, units),
  }));
  const full: Range = [points[0].day, points[points.length - 1].day];
  const fullSpan = full[1] - full[0];
  // Everything on one day can't zoom; those points are spread out evenly instead.
  const zoomable = fullSpan > 0;
  const minSpan = Math.min(fullSpan, Math.max(2, fullSpan / 40));
  const [x0, x1] = view ?? full;
  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  const xOf = (p: (typeof points)[number]) =>
    zoomable ? PAD.left + ((p.day - x0) / (x1 - x0)) * plotW : PAD.left + (plotW * p.index) / (points.length - 1);

  // Fit the y axis to the points in view. Zoomed into a gap between points, fit the two either side instead.
  const inView = points.filter((p) => p.day >= x0 && p.day <= x1);
  const after = points.findIndex((p) => p.day > x1);
  const fitted = inView.length > 0 ? inView : points.slice(Math.max(after - 1, 0), after + 1);
  const values = fitted.map((p) => p.y);
  let yMin = Math.min(...values);
  let yMax = Math.max(...values);
  const spread = Math.max(yMax - yMin, Math.max(yMax * 0.02, 0.5));
  yMin -= spread * 0.15;
  yMax += spread * 0.15;
  const yOf = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  const coords = points.map((p) => ({ ...p, cx: xOf(p), cy: yOf(p.y) }));
  const visible = coords.filter((c) => c.cx >= PAD.left - 0.5 && c.cx <= width - PAD.right + 0.5);
  const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(' ');
  const ticks = [yMin + (yMax - yMin) * 0.1, (yMin + yMax) / 2, yMax - (yMax - yMin) * 0.1];
  const unit = unitLabel(quantity, units);

  /** Keeps a range inside the data and no narrower than minSpan. A range covering everything becomes null. */
  const clamp = (start: number, end: number): Range | null => {
    let span = end - start;
    if (span < minSpan) {
      start = (start + end) / 2 - minSpan / 2;
      span = minSpan;
    }
    if (span >= fullSpan - 1e-6) return null;
    start = Math.min(Math.max(start, full[0]), full[1] - span);
    return [start, start + span];
  };

  /** Zooms by `factor` (above 1 zooms out) around a point on the plot, in SVG pixels. */
  const zoomAt = (px: number, factor: number) => {
    const at = x0 + ((px - PAD.left) / plotW) * (x1 - x0);
    setView(clamp(at - (at - x0) * factor, at + (x1 - at) * factor));
  };

  const toSvgX = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    return rect && rect.width > 0 ? ((clientX - rect.left) / rect.width) * width : clientX;
  };

  const showNearest = (px: number) => {
    if (visible.length === 0) return setActive(null);
    const nearest = visible.reduce((best, c) => (Math.abs(c.cx - px) < Math.abs(best.cx - px) ? c : best));
    setActive(nearest.index);
  };

  // Wheel zoom needs a non-passive listener so the page doesn't scroll at the same time.
  const onWheel = useRef<(event: WheelEvent) => void>(() => undefined);
  useLayoutEffect(() => {
    onWheel.current = (event) => {
      if (!zoomable) return;
      const zoomingOut = event.deltaY > 0;
      if (zoomingOut && view === null) return; // Nothing to zoom out of, so let the page scroll.
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      zoomAt(toSvgX(event.clientX), Math.exp(delta * 0.002));
    };
  });
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const listener = (event: WheelEvent) => onWheel.current(event);
    svg.addEventListener('wheel', listener, { passive: false });
    return () => svg.removeEventListener('wheel', listener);
  }, []);

  const startGesture = () => {
    const xs = [...pointers.current.values()];
    const from: Range = [x0, x1];
    if (xs.length >= 2) {
      const mid = (xs[0] + xs[1]) / 2;
      gesture.current = {
        kind: 'pinch',
        distance: Math.max(Math.abs(xs[0] - xs[1]), 1),
        from,
        anchor: x0 + ((mid - PAD.left) / plotW) * (x1 - x0),
      };
      setActive(null);
    } else if (xs.length === 1) {
      gesture.current = { kind: 'drag', startX: xs[0], from, moved: false };
    } else {
      gesture.current = null;
    }
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture only keeps a drag going outside the chart; the gesture works without it.
    }
    const px = toSvgX(event.clientX);
    pointers.current.set(event.pointerId, px);
    startGesture();
    if (pointers.current.size === 1) showNearest(px);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const px = toSvgX(event.clientX);
    if (!pointers.current.has(event.pointerId)) {
      if (event.pointerType === 'mouse') showNearest(px);
      return;
    }
    pointers.current.set(event.pointerId, px);
    const g = gesture.current;
    if (g?.kind === 'pinch' && zoomable) {
      const [a, b] = [...pointers.current.values()];
      const span = ((g.from[1] - g.from[0]) * g.distance) / Math.max(Math.abs(a - b), 1);
      const start = g.anchor - (((a + b) / 2 - PAD.left) / plotW) * span;
      setView(clamp(start, start + span));
    } else if (g?.kind === 'drag') {
      const dx = px - g.startX;
      if (Math.abs(dx) > 4) g.moved = true;
      if (g.moved && view !== null) {
        const shift = (-dx / plotW) * (g.from[1] - g.from[0]);
        setView(clamp(g.from[0] + shift, g.from[1] + shift));
        setActive(null);
      } else {
        showNearest(px);
      }
    }
  };

  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
    startGesture();
  };

  const hovered = active === null ? undefined : visible.find((c) => c.index === active);
  const tipLeft = hovered ? Math.min(Math.max(hovered.cx, 70), width - 70) : 0;
  const presets = PRESETS.filter((p) => p.days < fullSpan);
  const isRange = (days: number) =>
    view !== null && Math.abs(view[1] - view[0] - days) < 0.01 && Math.abs(view[1] - full[1]) < 0.01;

  return (
    <figure className="relative select-none">
      <figcaption className="sr-only">{title} over time. The history list below has every value.</figcaption>
      {zoomable && (
        <div className="mb-2 flex items-center gap-2">
          <div role="group" aria-label="Time range" className="flex gap-1">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={isRange(p.days)}
                onClick={() => setView(clamp(full[1] - p.days, full[1]))}
                className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 aria-pressed:bg-violet-100 aria-pressed:text-violet-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:aria-pressed:bg-violet-500/20 dark:aria-pressed:text-violet-200"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={view === null}
              onClick={() => setView(null)}
              className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 aria-pressed:bg-violet-100 aria-pressed:text-violet-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:aria-pressed:bg-violet-500/20 dark:aria-pressed:text-violet-200"
            >
              All
            </button>
          </div>
          <p className="ml-auto text-xs text-slate-400 dark:text-slate-500">Scroll or pinch to zoom</p>
        </div>
      )}
      <svg
        ref={svgRef}
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className={`block touch-none overflow-visible ${view ? 'cursor-grab active:cursor-grabbing' : ''}`}
        role="img"
        aria-label={`${title} trend chart, ${formatDay(dayFromNumber(x0), 'long')} to ${formatDay(dayFromNumber(x1), 'long')}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' && pointers.current.size === 0) setActive(null);
        }}
        onDoubleClick={() => setView(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PAD.left - 6} y={0} width={plotW + 12} height={HEIGHT - PAD.bottom + 6} />
          </clipPath>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={yOf(t)}
              y2={yOf(t)}
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <text
              x={PAD.left - 8}
              y={yOf(t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-slate-500 text-[11px] tabular-nums dark:fill-slate-400"
            >
              {formatNumber(t)}
            </text>
          </g>
        ))}
        <text
          x={PAD.left - 8}
          y={PAD.top - 6}
          textAnchor="end"
          className="fill-slate-500 text-[11px] dark:fill-slate-400"
        >
          {unit}
        </text>
        <text x={PAD.left} y={HEIGHT - 8} className="fill-slate-500 text-[11px] dark:fill-slate-400" data-axis="start">
          {formatDay(zoomable ? dayFromNumber(x0) : points[0].entry.date, 'long')}
        </text>
        <text
          x={width - PAD.right}
          y={HEIGHT - 8}
          textAnchor="end"
          className="fill-slate-500 text-[11px] dark:fill-slate-400"
          data-axis="end"
        >
          {formatDay(zoomable ? dayFromNumber(x1) : points[points.length - 1].entry.date, 'long')}
        </text>

        <g clipPath={`url(#${clipId})`}>
          <path
            d={path}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-violet-600 dark:stroke-violet-400"
          />
          {visible.map((c) => (
            <circle
              key={c.entry.id}
              cx={c.cx}
              cy={c.cy}
              r="4"
              strokeWidth="2"
              className="fill-violet-600 stroke-white dark:fill-violet-400 dark:stroke-slate-900"
            />
          ))}
        </g>

        {hovered && (
          <g pointerEvents="none">
            <line
              x1={hovered.cx}
              x2={hovered.cx}
              y1={PAD.top}
              y2={HEIGHT - PAD.bottom}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeDasharray="3 3"
            />
            <circle
              cx={hovered.cx}
              cy={hovered.cy}
              r="6"
              strokeWidth="2"
              className="fill-violet-600 stroke-white dark:fill-violet-400 dark:stroke-slate-900"
            />
          </g>
        )}
        {/* Transparent layer so the whole plot is a hit target, not just the thin line. */}
        <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="transparent" />
      </svg>
      {hovered && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
          style={{ left: tipLeft, top: zoomable ? 36 : 0 }}
        >
          <span className="font-semibold tabular-nums">
            {formatNumber(hovered.y)} {unit}
          </span>{' '}
          · {formatDay(hovered.entry.date, 'long')}
        </div>
      )}
    </figure>
  );
}
