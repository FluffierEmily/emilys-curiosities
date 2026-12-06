import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { dayNumber, formatDay } from '../data/dates';
import type { Entry } from '../data/store';
import { formatNumber, toDisplay, unitLabel, type Quantity, type UnitSystem } from '../data/units';

interface Props {
  title: string;
  entries: Entry[];
  quantity: Quantity;
  units: UnitSystem;
}

const HEIGHT = 200;
const PAD = { top: 16, right: 16, bottom: 28, left: 44 };

/** Single-series line over time. Entries arrive newest first. Hover or drag to read a point. */
export function TrendChart({ title, entries, quantity, units }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [active, setActive] = useState<number | null>(null);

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

  if (entries.length < 2) {
    return (
      <div ref={ref} className="min-w-0">
        <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {entries.length === 0 ? 'No measurements yet.' : 'Add one more measurement to see a trend.'}
        </div>
      </div>
    );
  }

  const points = [...entries].reverse().map((entry) => ({
    entry,
    x: dayNumber(entry.date),
    y: toDisplay(entry.value, quantity, units),
  }));

  const xMin = points[0].x;
  const xMax = points[points.length - 1].x;
  const values = points.map((p) => p.y);
  let yMin = Math.min(...values);
  let yMax = Math.max(...values);
  const spread = Math.max(yMax - yMin, Math.max(yMax * 0.02, 0.5));
  yMin -= spread * 0.15;
  yMax += spread * 0.15;

  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  // Time axis. When every point is on one day, spread them evenly instead of stacking them.
  const sx = (p: (typeof points)[number], i: number) => {
    if (xMax === xMin) return PAD.left + (plotW * i) / (points.length - 1);
    return PAD.left + ((p.x - xMin) / (xMax - xMin)) * plotW;
  };
  const sy = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;
  const coords = points.map((p, i) => ({ ...p, cx: sx(p, i), cy: sy(p.y) }));
  const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(' ');
  const ticks = [yMin + (yMax - yMin) * 0.1, (yMin + yMax) / 2, yMax - (yMax - yMin) * 0.1];
  const unit = unitLabel(quantity, units);

  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * width;
    let nearest = 0;
    for (let i = 1; i < coords.length; i++) {
      if (Math.abs(coords[i].cx - x) < Math.abs(coords[nearest].cx - x)) nearest = i;
    }
    setActive(nearest);
  };

  const hovered = active === null ? null : coords[active];
  const tipLeft = hovered ? Math.min(Math.max(hovered.cx, 70), width - 70) : 0;

  return (
    <div ref={ref} className="min-w-0">
      <figure className="relative select-none">
        <figcaption className="sr-only">{title} over time. The history list below has every value.</figcaption>
        <svg
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block touch-pan-y overflow-visible"
          role="img"
          aria-label={`${title} trend chart`}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={sy(t)}
                y2={sy(t)}
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <text
                x={PAD.left - 8}
                y={sy(t)}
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
          <text x={PAD.left} y={HEIGHT - 8} className="fill-slate-500 text-[11px] dark:fill-slate-400">
            {formatDay(points[0].entry.date, 'long')}
          </text>
          <text
            x={width - PAD.right}
            y={HEIGHT - 8}
            textAnchor="end"
            className="fill-slate-500 text-[11px] dark:fill-slate-400"
          >
            {formatDay(points[points.length - 1].entry.date, 'long')}
          </text>

          <path
            d={path}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-violet-600 dark:stroke-violet-400"
          />
          {coords.map((c) => (
            <circle
              key={c.entry.id}
              cx={c.cx}
              cy={c.cy}
              r="4"
              strokeWidth="2"
              className="fill-violet-600 stroke-[#faf9f6] dark:fill-violet-400 dark:stroke-[#0f172a]"
            />
          ))}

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
                className="fill-violet-600 stroke-[#faf9f6] dark:fill-violet-400 dark:stroke-[#0f172a]"
              />
            </g>
          )}
          {/* Transparent layer so the whole plot is a hit target, not just the thin line. */}
          <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="transparent" />
        </svg>
        {hovered && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
            style={{ left: tipLeft }}
          >
            <span className="font-semibold tabular-nums">
              {formatNumber(hovered.y)} {unit}
            </span>{' '}
            · {formatDay(hovered.entry.date, 'long')}
          </div>
        )}
      </figure>
    </div>
  );
}
