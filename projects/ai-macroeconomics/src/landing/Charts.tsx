// Pastel charts drawn from the page's charts, the funding table, and the overview carousel.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  prefersReducedMotion,
  usePage,
  type BarChartSpec,
  type BarRow,
  type BarTone,
  type ColumnChartSpec,
  type ScheduleChartSpec,
  type StackChartSpec,
  type StackTone,
} from './page';
import { CalcMarker } from './Calc';
import { RichText, SourceLink } from './Rich';

/** Fills for stacked charts, as CSS classes (HTML bars) and colours (SVG columns). */
const STACK_FILL: Record<StackTone, { cls: string; hex: string }> = {
  blue: { cls: 'bg-blue-400', hex: '#5898ee' },
  blueSoft: { cls: 'bg-blue-200', hex: '#c0d9fb' },
  green: { cls: 'bg-green-400', hex: '#6dc486' },
  greenSoft: { cls: 'bg-green-200', hex: '#cae9d0' },
  indigo: { cls: 'bg-indigo-400', hex: '#828af0' },
  indigoSoft: { cls: 'bg-indigo-200', hex: '#cdd3fc' },
  slate: { cls: 'bg-slate-300', hex: '#cbd5e1' },
};

function StackLegend({ series }: { series: { name: string; tone: StackTone }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
      {series.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5">
          <span aria-hidden className={`h-3 w-3 shrink-0 rounded-[3px] ${STACK_FILL[s.tone].cls}`} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

/** Horizontal stacked bars, one row per label, with the row's total after the bar. */
export function StackChart({ spec }: { spec: StackChartSpec }) {
  const pct = (v: number) => (v / spec.max) * 100;
  return (
    <div>
      <p className="mb-2 text-xs text-slate-600">Values in {spec.unit}</p>
      <StackLegend series={spec.series} />
      <ul className="space-y-1">
        {spec.rows.map((r, ri) => {
          let at = 0;
          const sum = r.values.reduce((a, b) => a + b, 0);
          return (
            <li
              key={ri}
              aria-label={`${r.label}: ${r.total}`}
              className={`group grid grid-cols-1 items-center rounded-xl px-1.5 py-0.5 transition-colors hover:bg-blue-50 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-3 ${r.gapBefore ? 'mt-3' : ''}`}
            >
              <span className={`text-[0.8rem] leading-tight sm:text-sm ${r.strong ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>{r.label}</span>
              <span className="relative block h-7 sm:h-8">
                <span className="absolute inset-y-0 right-28 left-0">
                  {r.values.map((v, i) => {
                    const left = pct(at);
                    at += v;
                    if (v <= 0) return null;
                    const last = at >= sum - 1e-9;
                    return (
                      <span
                        key={i}
                        aria-hidden
                        className={`absolute top-1.5 bottom-1.5 ${STACK_FILL[spec.series[i].tone].cls} ${last ? 'rounded-r-[5px]' : ''} ring-1 ring-white/70`}
                        style={{ left: `${left}%`, width: `${pct(v)}%` }}
                      />
                    );
                  })}
                  <span
                    className="absolute top-1/2 -translate-y-1/2 px-1 text-xs font-semibold whitespace-nowrap text-slate-800 tabular-nums"
                    style={{ left: `${pct(sum)}%` }}
                  >
                    {r.total}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Fills for bar charts. Red is the unsolved cards' red, for the one series on such a card that shows what is unsolved. */
const BAR_FILL: Record<BarTone, string> = {
  blue: 'bg-blue-400',
  green: 'bg-green-400',
  indigo: 'bg-indigo-400',
  slate: 'bg-slate-300',
  red: 'bg-[#e30000]/60',
};

/** Horizontal bars with a value label on each; values below zero go left of a zero line. The numbers are also in a table. */
export function BarChart({ spec }: { spec: BarChartSpec }) {
  const ends = (v: BarRow['value']): [number, number] => (Array.isArray(v) ? v : v < 0 ? [v, 0] : [0, v]);
  const rows = spec.groups.flatMap((g) => g.rows);
  // Room beside the bars for the longest label on each side, in characters of the chart's text size,
  // the same in every group so the groups' bars share one width.
  const width = (neg: boolean) => Math.max(0, ...rows.filter((r) => ends(r.value)[0] < 0 === neg).map((r) => r.display.length));
  const room = (chars: number) => (chars ? `calc(${chars}ch + 0.6rem)` : '0px');
  const left = room(width(true));
  const right = room(width(false));
  const side = spec.labelWidth ? { gridTemplateColumns: `${spec.labelWidth} minmax(0,1fr)` } : undefined;
  const markerLine = spec.marker?.tone === 'red' ? 'border-[#c4001a]' : 'border-slate-500';
  return (
    <div className="text-xs">
      <p className="mb-2 text-slate-600">{spec.unit}</p>
      {(spec.legend || spec.marker) && (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-slate-700">
          {spec.legend?.map((l) => (
            <li key={l.name} className="flex items-center gap-1.5">
              <span aria-hidden className={`h-3 w-3 shrink-0 rounded-[3px] ${BAR_FILL[l.tone]}`} />
              {l.name}
            </li>
          ))}
          {spec.marker && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className={`h-3 w-0 shrink-0 border-l-2 border-dashed ${markerLine}`} />
              {spec.marker.label}
            </li>
          )}
        </ul>
      )}
      <div role="img" aria-label={`${spec.title}. Bar chart; table below.`}>
        {spec.groups.map((g, gi) => {
          const min = g.min ?? spec.min ?? 0;
          const max = g.max ?? spec.max;
          const pct = (v: number) => ((v - min) / (max - min)) * 100;
          return (
          <div key={gi} className={gi ? 'mt-3' : ''}>
            {g.label && <p className="mb-1 font-semibold text-slate-800">{g.label}</p>}
            <ul>
              {g.rows.map((r) => {
                const [lo, hi] = ends(r.value);
                const neg = lo < 0;
                return (
                  <li
                    key={r.label}
                    className={`grid items-center gap-x-2 ${side ? '' : 'grid-cols-1 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-3'}`}
                    style={side}
                  >
                    <span className="leading-tight text-slate-700 sm:text-[0.8rem]">{r.label}</span>
                    <span className="relative block h-6">
                      <span className="absolute inset-y-0" style={{ left, right }}>
                        {min < 0 && <span aria-hidden className="absolute inset-y-0 w-px bg-slate-400" style={{ left: `${pct(0)}%` }} />}
                        {hi > lo && (
                          <span
                            aria-hidden
                            className={`absolute top-1 bottom-1 rounded-[4px] ${BAR_FILL[r.tone ?? 'blue']}`}
                            style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }}
                          />
                        )}
                        {spec.marker && (
                          <span aria-hidden className={`absolute inset-y-0 border-l-2 border-dashed ${markerLine}`} style={{ left: `${pct(spec.marker.value)}%` }} />
                        )}
                        <span
                          className={`absolute top-1/2 -translate-y-1/2 font-semibold whitespace-nowrap text-slate-800 tabular-nums ${neg ? 'pr-1.5' : 'pl-1.5'}`}
                          style={neg ? { right: `${100 - pct(lo)}%` } : { left: `${pct(hi)}%` }}
                        >
                          {r.display}
                        </span>
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          );
        })}
      </div>
      <details className="mt-2 text-slate-700">
        <summary className="cursor-pointer rounded-full font-medium text-blue-800 hover:text-blue-950">View as table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <tbody>
              {spec.groups.flatMap((g) =>
                g.rows.map((r) => (
                  <tr key={`${g.label}-${r.label}`} className="border-t border-blue-100">
                    <td className="py-1 pr-2">{g.label ? `${g.label}: ${r.label}` : r.label}</td>
                    <td className="py-1 font-semibold whitespace-nowrap">{r.display}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Vertical stacked columns over time, with a label above each column and the numbers in a table. */
export function ColumnChart({ spec }: { spec: ColumnChartSpec }) {
  const n = spec.columns.length;
  const W = 360;
  const H = spec.height ?? 260;
  const m = { l: 36, r: spec.refs ? 66 : 6, t: 22, b: n > 8 ? 34 : 46 };
  const slot = (W - m.l - m.r) / n;
  const bw = Math.min(34, slot * 0.66);
  const y = (v: number) => H - m.b - (v / spec.max) * (H - m.t - m.b);
  const small = n > 8;
  const single = spec.series.length === 1;
  return (
    <div>
      <p className="mb-2 text-xs text-slate-600">Values in {spec.unit}</p>
      {/* A single series needs no legend: the title names it. */}
      {!single && <StackLegend series={spec.series} />}
      {/* A short chart (a question card's) stays short on a wide screen: it is centred, not scaled past 1.25× its size. */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full select-none"
        style={spec.height ? { maxHeight: spec.height * 1.25 } : undefined}
        role="img"
        aria-label={`${spec.title}. ${single ? 'Column' : 'Stacked column'} chart; table below.`}>
        {spec.ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={m.l - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#475569">
              {spec.tickFormat(t)}
            </text>
          </g>
        ))}
        {spec.columns.map((c, ci) => {
          const cx = m.l + slot * ci + slot / 2;
          let acc = 0;
          const muted = spec.muted?.includes(ci);
          const lines = c.split('\n');
          return (
            <g key={c} opacity={muted ? 0.55 : 1}>
              {spec.series.map((s) => {
                const v = s.values[ci];
                const y0 = y(acc);
                acc += v;
                if (v <= 0) return null;
                return <rect key={s.name} x={cx - bw / 2} y={y(acc)} width={bw} height={Math.max(0.5, y0 - y(acc))} fill={STACK_FILL[s.tone].hex} stroke="#fff" strokeWidth={1} />;
              })}
              {spec.tops[ci] && (
                <text x={cx} y={y(acc) - 5} textAnchor="middle" fontSize={small ? 9.5 : 11.5} fontWeight={700} fill="#1e293b">
                  {spec.tops[ci]}
                </text>
              )}
              {lines.map((l, li) => (
                <text key={li} x={cx} y={H - m.b + 14 + li * 12} textAnchor="middle" fontSize={small ? 10 : 10.5} fill={li ? '#64748b' : '#334155'}>
                  {l}
                </text>
              ))}
            </g>
          );
        })}
        {/* Reference lines run over the columns; their labels sit in the right-hand gutter, clear of every column. */}
        {spec.refs?.map((r) => (
          <g key={r.label}>
            <line x1={m.l} x2={W - m.r} y1={y(r.value)} y2={y(r.value)} stroke="#64748b" strokeWidth={1.5} strokeDasharray="4 4" />
            {r.label.split('\n').map((l, li, all) => (
              <text key={li} x={W - m.r + 6} y={y(r.value) + 4 + (li - (all.length - 1) / 2) * 12} fontSize={10.5} fontWeight={600} fill="#334155">
                {l}
              </text>
            ))}
          </g>
        ))}
        <text x={(m.l + W - m.r) / 2} y={H - 3} textAnchor="middle" fontSize={11.5} fill="#334155">
          {spec.xLabel}
        </text>
      </svg>
      <details className="mt-2 text-xs text-slate-700">
        <summary className="cursor-pointer rounded-full font-medium text-blue-800 hover:text-blue-950">View as table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="text-slate-600">
                <th className="py-1 pr-2 font-medium">{spec.xLabel.split(';')[0]}</th>
                {spec.series.map((s) => (
                  <th key={s.name} className="py-1 pr-2 font-medium">
                    {s.name}
                  </th>
                ))}
                <th className="py-1 pr-2 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {spec.columns.map((c, ci) => (
                <tr key={c} className="border-t border-blue-100">
                  <td className="py-1 pr-2 whitespace-nowrap">{c.replace('\n', ' ')}</td>
                  {spec.series.map((s) => (
                    <td key={s.name} className="py-1 pr-2">
                      {spec.tickFormat(s.values[ci])}
                    </td>
                  ))}
                  <td className="py-1 pr-2 font-semibold">{spec.tops[ci] || spec.tickFormat(spec.series.reduce((a, s) => a + s.values[ci], 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;
const fmtAt = (v: number | null) => (v === null ? '—' : usd(v));
const usdK = (v: number) => (v === 0 ? '$0' : `$${Math.round(v / 100) / 10}k`);

const SCHEDULE_STYLE: Record<ScheduleChartSpec['series'][number]['tone'], string> = {
  blue: '#005cbb',
  green: '#198f4b',
  indigo: '#4d4bbe',
  slate: '#64748b',
};
const scheduleDash = (s: ScheduleChartSpec['series'][number]) => (s.dash ? (s.tone === 'slate' ? '2 4' : '7 5') : undefined);

/** Value of a piecewise-linear series at x, or null outside its first and last point. */
function valueAt(points: [number, number][], x: number): number | null {
  if (x < points[0][0] || x > points[points.length - 1][0]) return null;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return points[points.length - 1][1];
}

/** Dollar schedules against income (such as a payment that phases out), with a picker for a few income levels. */
export function ScheduleChart({ spec }: { spec: ScheduleChartSpec }) {
  const [idx, setIdx] = useState(1);
  const W = 360;
  const H = 280;
  const m = { l: 44, r: 14, t: 20, b: 44 };
  const x = (v: number) => m.l + (v / spec.xMax) * (W - m.l - m.r);
  const y = (v: number) => H - m.b - (v / spec.yMax) * (H - m.t - m.b);
  const at = spec.stops[idx];

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    spec.stops.forEach((s, i) => {
      if (Math.abs(x(s) - vx) < Math.abs(x(spec.stops[best]) - vx)) best = i;
    });
    setIdx(best);
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Pick an income level">
        <span className="mr-1 text-xs text-slate-600">{spec.xLabel}:</span>
        {spec.stops.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={i === idx}
            onClick={() => setIdx(i)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition ${
              i === idx ? 'bg-blue-600 text-white shadow' : 'bg-blue-50 text-blue-900 ring-1 ring-blue-200 hover:bg-blue-100'
            }`}
          >
            {usdK(s)}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-pan-y select-none" role="img" aria-label={`${spec.title}. Line chart; values below.`} onPointerMove={onMove}>
        {spec.yTicks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={13} fill="#475569">
              {usdK(t)}
            </text>
          </g>
        ))}
        {spec.xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - m.b + 18} textAnchor="middle" fontSize={13} fill="#475569">
            {usdK(t)}
          </text>
        ))}
        <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize={13} fill="#334155">
          {spec.xLabel}
        </text>
        {spec.markers.map((mk, i) => (
          <g key={mk.x}>
            <line x1={x(mk.x)} x2={x(mk.x)} y1={m.t} y2={H - m.b} stroke="#64748b" strokeWidth={1.5} strokeDasharray="4 4" />
            <text x={x(mk.x) + (mk.anchor === 'end' ? -6 : 6)} y={m.t + 10 + i * 15} textAnchor={mk.anchor ?? 'start'} fontSize={12.5} fill="#334155" fontWeight={600}>
              {mk.label}
            </text>
          </g>
        ))}
        <line x1={x(at)} x2={x(at)} y1={m.t} y2={H - m.b} stroke="#94a3b8" strokeWidth={1} />
        {spec.series.map((s) => {
          const color = SCHEDULE_STYLE[s.tone];
          const v = valueAt(s.points, at);
          return (
            <g key={s.name}>
              <polyline
                points={s.points.map(([px, py]) => `${x(px)},${y(py)}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth={s.tone === 'indigo' ? 3 : 2}
                strokeDasharray={scheduleDash(s)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {v !== null && <circle cx={x(at)} cy={y(v)} r={4.5} fill={color} stroke="#fff" strokeWidth={2} />}
            </g>
          );
        })}
      </svg>
      <div aria-live="polite" className="mt-1 rounded-2xl bg-blue-50/80 px-3 py-2 text-xs text-slate-700">
        <span className="block font-semibold text-slate-900">
          At {usd(at)} a year: <span className="font-normal">{spec.stopNotes[at]}</span>
        </span>
        {spec.series.map((s) => (
          <span key={s.name} className="mt-0.5 flex items-center gap-1.5">
            <svg aria-hidden width="18" height="6" className="shrink-0">
              <line x1="1" x2="17" y1="3" y2="3" stroke={SCHEDULE_STYLE[s.tone]} strokeWidth="2.5" strokeDasharray={scheduleDash(s)} strokeLinecap="round" />
            </svg>
            {s.short}: <span className="font-semibold tabular-nums">{fmtAt(valueAt(s.points, at))}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function ChartCard({ k, compact = false }: { k: string; compact?: boolean }) {
  const { charts, chartTakeaway } = usePage();
  const spec = charts[k];
  const takeaway = chartTakeaway(k);
  return (
    <figure className={`flex flex-col gap-3 ${compact ? '' : 'rounded-[2rem] border border-white bg-white/85 p-5 shadow-[0_16px_40px_-20px_rgba(30,90,160,0.35)] sm:p-6'}`}>
      <figcaption>
        <span className={`block font-semibold text-slate-900 ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>{spec.title}</span>
        {takeaway && (
          <span className={`mt-1.5 block leading-relaxed text-slate-700 ${compact ? 'text-sm' : 'text-sm sm:text-[0.95rem]'}`}>
            <RichText text={takeaway} />
          </span>
        )}
      </figcaption>
      <div>
        {spec.kind === 'schedule' ? (
          <ScheduleChart spec={spec} />
        ) : spec.kind === 'stack' ? (
          <StackChart spec={spec} />
        ) : spec.kind === 'bars' ? (
          <BarChart spec={spec} />
        ) : (
          <ColumnChart spec={spec} />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <SourceLink id={spec.source} />
        {spec.calc && <CalcMarker id={spec.calc} label="How the plotted figures were calculated" />}
      </div>
    </figure>
  );
}

/** The illustrative funding sources for the reservoir, by phase. */
export function FundingTable() {
  const { funding } = usePage();
  const last = funding.columns.length - 1;
  // Every value column but the last keeps right padding; value cells never wrap.
  const cell = (i: number) => `py-1.5 ${i < last ? 'pr-3 ' : ''}whitespace-nowrap`;
  return (
    <div className="overflow-x-auto">
      <p className="mb-2 text-xs text-slate-600">{funding.note}</p>
      <table className="w-full min-w-[16rem] text-left text-[0.8rem] tabular-nums sm:text-sm">
        <thead>
          <tr className="text-xs text-slate-600">
            <th className="py-1.5 pr-3 font-medium">Source</th>
            {funding.columns.map((c, i) => (
              <th key={c} className={i < last ? 'py-1.5 pr-3 font-medium whitespace-nowrap' : 'py-1.5 font-medium'}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {funding.rows.map((r) => (
            <tr key={r.label} className="border-t border-blue-100">
              <td className="py-1.5 pr-3">{r.label}</td>
              {r.values.map((v, i) => (
                <td key={i} className={cell(i)}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t-2 border-blue-200 font-semibold text-slate-900">
            <td className="py-1.5 pr-3">{funding.total.label}</td>
            {funding.total.values.map((v, i) => (
              <td key={i} className={cell(i)}>
                {v}
              </td>
            ))}
          </tr>
          <tr className="font-semibold text-green-800">
            <td className="py-1.5 pr-3">{funding.highlight.label}</td>
            {funding.highlight.values.map((v, i) => (
              <td key={i} className={cell(i)}>
                {v}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <SourceLink id={funding.source} />
        {funding.calc && <CalcMarker id={funding.calc} label="How these figures were calculated" />}
      </div>
    </div>
  );
}

/** The track's vertical padding (pt-1 pb-7), added to the active slide's height; the bottom fade sits in the padding. */
const TRACK_PAD_Y = 4 + 28;

export function ChartCarousel() {
  const { carousel: CAROUSEL, charts, overview } = usePage();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  /** The slide an arrow or dot is scrolling to, until the scroll gets there or ends. */
  const heading = useRef<{ i: number; left: number } | null>(null);
  // The track takes the active slide's height, so a short chart never sits in a tall empty box
  // and opening one slide's table does not stretch the others.
  const [height, setHeight] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: false, end: true, side: 24 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const slide = el.children[active] as HTMLElement | undefined;
    if (slide?.offsetHeight) setHeight(slide.offsetHeight + TRACK_PAD_Y);
    const start = el.scrollLeft > 4;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    // The fade covers only the peeking strip beside a centred slide.
    const side = slide ? Math.max(0, Math.round((el.clientWidth - slide.offsetWidth) / 2) - 2) : 24;
    setEdges((e) => (e.start === start && e.end === end && e.side === side ? e : { start, end, side }));
  }, [active]);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    Array.from(el.children).forEach((c) => ro.observe(c));
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // A swipe during an arrow scroll lands somewhere else; once any scroll ends, trust the position again.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const done = () => {
      heading.current = null;
    };
    // Only sideways wheel input moves the carousel; vertical wheel scrolls the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) done();
    };
    el.addEventListener('scrollend', done);
    el.addEventListener('pointerdown', done);
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      el.removeEventListener('scrollend', done);
      el.removeEventListener('pointerdown', done);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const target = el?.children[i] as HTMLElement | undefined;
    if (!el || !target) return;
    const left = target.offsetLeft - (el.clientWidth - target.clientWidth) / 2;
    heading.current = { i, left: Math.max(0, Math.min(left, el.scrollWidth - el.clientWidth)) };
    el.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    setActive(i);
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    // While an arrow or dot scroll is under way, keep its target active so the height doesn't bounce.
    if (heading.current) {
      if (Math.abs(el.scrollLeft - heading.current.left) > 2) return;
      heading.current = null;
    }
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const h = c as HTMLElement;
      const d = Math.abs(h.offsetLeft + h.clientWidth / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setActive(best);
    measure();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      go(Math.min(CAROUSEL.length - 1, Math.max(0, active + (e.key === 'ArrowRight' ? 1 : -1))));
    }
  };
  // Neighbouring slides fade out at the edges instead of being cut off.
  // A taller neighbour is also faded where the track cuts it off at the bottom.
  const fade = `linear-gradient(to right, transparent 0, #000 ${edges.start ? edges.side : 0}px, #000 calc(100% - ${edges.end ? edges.side : 0}px), transparent 100%), linear-gradient(to bottom, #000 calc(100% - 28px), transparent 100%)`;

  const navBtn =
    'grid h-11 w-11 place-items-center rounded-full bg-white text-blue-800 shadow-md ring-1 ring-blue-100 transition hover:bg-blue-50 disabled:opacity-40 disabled:hover:bg-white';

  return (
    <section aria-roledescription="carousel" aria-label={overview.carouselLabel} onKeyDown={onKey}>
      <div
        ref={track}
        onScroll={onScroll}
        className="relative -mr-4 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto overflow-y-hidden scroll-smooth pt-1 pr-4 pb-7 transition-[height] duration-300 [scrollbar-width:none] sm:-mr-6 sm:pr-6 [&::-webkit-scrollbar]:hidden"
        style={{ height: height ?? undefined, maskImage: fade, WebkitMaskImage: fade, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}
      >
        {CAROUSEL.map((k, i) => (
          <div
            key={k}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${CAROUSEL.length}: ${charts[k].title}`}
            className="w-[88%] shrink-0 snap-center sm:w-[72%] lg:w-[58%]"
          >
            <ChartCard k={k} />
          </div>
        ))}
      </div>
      {/* Sits directly under the active slide (the track takes its height), never over its content. */}
      <div className="mx-auto flex w-fit items-center justify-center gap-4">
        <button type="button" className={navBtn} onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous chart">
          <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.5 4.5 7 10l5.5 5.5" />
          </svg>
        </button>
        <div className="flex items-center gap-1">
          {CAROUSEL.map((k, i) => (
            <button
              key={k}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show chart ${i + 1}: ${charts[k].title}`}
              aria-current={i === active ? 'true' : undefined}
              className="grid h-8 w-8 place-items-center rounded-full"
            >
              <span className={`block h-2.5 rounded-full transition-all ${i === active ? 'w-6 bg-green-400' : 'w-2.5 bg-blue-200 hover:bg-blue-300'}`} />
            </button>
          ))}
        </div>
        <button type="button" className={navBtn} onClick={() => go(active + 1)} disabled={active === CAROUSEL.length - 1} aria-label="Next chart">
          <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.5 4.5 13 10l-5.5 5.5" />
          </svg>
        </button>
      </div>
    </section>
  );
}
