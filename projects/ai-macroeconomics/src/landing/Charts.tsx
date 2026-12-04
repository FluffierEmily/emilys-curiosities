// Pastel charts drawn from content.charts, the funding table, and the overview carousel.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { charts, funding, type BarDatum, type SourceId } from './content';
import { carouselCharts, chartTakeaway, prefersReducedMotion } from './data';
import { RichText, SourceLink } from './Rich';

export type ChartKey = keyof typeof charts;
type BarSpec = { title: string; unit: string; source: SourceId; data: BarDatum[] };

const fmtBar = (d: BarDatum, unit: string, signed: boolean) => {
  if (d.display) return d.display;
  const pct = unit.startsWith('%') ? '%' : '';
  const sign = signed && d.value > 0 ? '+' : d.value < 0 ? '−' : '';
  return `${sign}${Math.abs(d.value)}${pct}`;
};

export function BarChart({ spec }: { spec: BarSpec }) {
  const vals = spec.data.map((d) => d.value);
  const min = Math.min(0, ...vals);
  const max = Math.max(0, ...vals);
  const span = max - min || 1;
  const zero = (-min / span) * 100;
  const signed = min < 0;
  return (
    <div>
      {spec.unit !== '%' && <p className="mb-2 text-xs text-slate-600">Values in {spec.unit}</p>}
      <ul className="space-y-1.5">
        {spec.data.map((d) => {
          const w = (Math.abs(d.value) / span) * 100;
          const neg = d.value < 0;
          const start = neg ? zero - w : zero;
          const end = start + w;
          const label = fmtBar(d, spec.unit, signed);
          return (
            <li
              key={d.label}
              className="group grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] items-center gap-2 rounded-xl px-1.5 py-0.5 transition-colors hover:bg-sky-50 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-3"
            >
              <span className={`text-[0.8rem] leading-tight sm:text-sm ${d.highlight ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
                {d.label}
              </span>
              <span className="relative block h-8">
                <span className={`absolute inset-y-0 ${signed ? 'right-12 left-12' : 'right-14 left-0'}`}>
                  {signed && <span aria-hidden className="absolute inset-y-0 w-px bg-slate-300" style={{ left: `${zero}%` }} />}
                  <span
                    aria-hidden
                    className={`absolute top-1.5 bottom-1.5 ${neg ? 'rounded-l-[5px]' : 'rounded-r-[5px]'} ${
                      d.highlight ? 'bg-pink-400' : 'bg-sky-300 group-hover:bg-sky-400'
                    } transition-colors`}
                    style={{ left: `${start}%`, width: `max(${w}%, 3px)` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 px-1 text-xs font-semibold whitespace-nowrap text-slate-800 tabular-nums"
                    style={neg ? { right: `${100 - start}%` } : { left: `${end}%` }}
                  >
                    {label}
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

const SERIES_STYLE = [
  { color: '#0284c7', dash: '' },
  { color: '#db2777', dash: '7 5' },
  { color: '#9333ea', dash: '2 4' },
];

const fmtPct = (v: number) => `${v < 1 ? v.toFixed(2) : v.toFixed(1)}%`;

export function MoneyChart() {
  const spec = charts.moneyCapacity;
  const [idx, setIdx] = useState(2);
  const W = 360;
  const H = 280;
  const m = { l: 38, r: 12, t: 20, b: 44 };
  const gMax = Math.max(...spec.growth);
  const yMax = 14;
  const x = (g: number) => m.l + (g / gMax) * (W - m.l - m.r);
  const y = (v: number) => H - m.b - (v / yMax) * (H - m.t - m.b);
  const g = spec.growth[idx];
  const shortName = (n: string) => n.split(' (')[0].replace(', upper bound', '');

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    spec.growth.forEach((gg, i) => {
      if (Math.abs(x(gg) - vx) < Math.abs(x(spec.growth[best]) - vx)) best = i;
    });
    setIdx(best);
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Pick a real growth rate">
        <span className="mr-1 text-xs text-slate-600">{spec.xLabel}:</span>
        {spec.growth.map((gg, i) => (
          <button
            key={gg}
            type="button"
            aria-pressed={i === idx}
            onClick={() => setIdx(i)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition ${
              i === idx ? 'bg-sky-600 text-white shadow' : 'bg-sky-50 text-sky-900 ring-1 ring-sky-200 hover:bg-sky-100'
            }`}
          >
            {gg}%
          </button>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-pan-y select-none"
        role="img"
        aria-label={`${spec.title}. Line chart; table below.`}
        onPointerMove={onMove}
      >
        {[0, 4, 8, 12].map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={13} fill="#475569">
              {t}%
            </text>
          </g>
        ))}
        {spec.growth.map((gg) => (
          <text key={gg} x={x(gg)} y={H - m.b + 18} textAnchor="middle" fontSize={13} fill="#475569">
            {gg}%
          </text>
        ))}
        <text x={(m.l + W - m.r) / 2} y={H - 4} textAnchor="middle" fontSize={13} fill="#334155">
          {spec.xLabel}
        </text>
        <line x1={m.l} x2={W - m.r} y1={y(spec.referenceLine.value)} y2={y(spec.referenceLine.value)} stroke="#64748b" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={m.l + 6} y={y(spec.referenceLine.value) - 7} fontSize={12.5} fill="#334155" fontWeight={600}>
          {spec.referenceLine.label}
        </text>
        <line x1={x(g)} x2={x(g)} y1={m.t} y2={H - m.b} stroke="#94a3b8" strokeWidth={1} />
        {spec.series.map((s, si) => {
          const st = SERIES_STYLE[si];
          const pts = spec.growth.map((gg) => [x(gg), y(spec.capacity(s.base, gg))] as const);
          const last = pts[pts.length - 1];
          return (
            <g key={s.name}>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={st.color} strokeWidth={2} strokeDasharray={st.dash} strokeLinecap="round" />
              {pts.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r={i === idx ? 5 : 3.5} fill={st.color} stroke="#fff" strokeWidth={2} />
              ))}
              <text x={last[0] - 4} y={last[1] + (si === 0 ? 18 : -9)} textAnchor="end" fontSize={12.5} fill="#1e293b" fontWeight={600}>
                {shortName(s.name)}
              </text>
            </g>
          );
        })}
      </svg>
      <div aria-live="polite" className="mt-1 rounded-2xl bg-sky-50/80 px-3 py-2 text-xs text-slate-700">
        <span className="block font-semibold text-slate-900">At {g}% real growth:</span>
        {spec.series.map((s, si) => (
          <span key={s.name} className="mt-0.5 flex items-center gap-1.5">
            <svg aria-hidden width="18" height="6" className="shrink-0">
              <line x1="1" x2="17" y1="3" y2="3" stroke={SERIES_STYLE[si].color} strokeWidth="2.5" strokeDasharray={SERIES_STYLE[si].dash} strokeLinecap="round" />
            </svg>
            {s.name}: <span className="font-semibold tabular-nums">{fmtPct(spec.capacity(s.base, g))}</span>
          </span>
        ))}
      </div>
      <details className="mt-2 text-xs text-slate-700">
        <summary className="cursor-pointer rounded-full font-medium text-sky-800 hover:text-sky-950">View as table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="text-slate-600">
                <th className="py-1 pr-2 font-medium">Growth</th>
                {spec.series.map((s) => (
                  <th key={s.name} className="py-1 pr-2 font-medium">
                    {shortName(s.name)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {spec.growth.map((gg) => (
                <tr key={gg} className="border-t border-sky-100">
                  <td className="py-1 pr-2">{gg}%</td>
                  {spec.series.map((s) => (
                    <td key={s.name} className="py-1 pr-2">
                      {fmtPct(spec.capacity(s.base, gg))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function ChartCard({ k, compact = false }: { k: ChartKey; compact?: boolean }) {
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
      <div>{k === 'moneyCapacity' ? <MoneyChart /> : <BarChart spec={charts[k]} />}</div>
      <SourceLink id={spec.source} />
    </figure>
  );
}

/** The illustrative funding sources for the account, by phase. */
export function FundingTable() {
  return (
    <div className="overflow-x-auto">
      <p className="mb-2 text-xs text-slate-600">{funding.note}</p>
      <table className="w-full min-w-[16rem] text-left text-[0.8rem] tabular-nums sm:text-sm">
        <thead>
          <tr className="text-xs text-slate-600">
            <th className="py-1.5 pr-3 font-medium">Source</th>
            <th className="py-1.5 pr-3 font-medium whitespace-nowrap">Around 2030</th>
            <th className="py-1.5 font-medium">Later</th>
          </tr>
        </thead>
        <tbody>
          {funding.rows.map((r) => (
            <tr key={r.source} className="border-t border-sky-100">
              <td className="py-1.5 pr-3">{r.source}</td>
              <td className="py-1.5 pr-3 whitespace-nowrap">{r.phase1}</td>
              <td className="py-1.5 whitespace-nowrap">{r.phase2}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-sky-200 font-semibold text-slate-900">
            <td className="py-1.5 pr-3">Total</td>
            <td className="py-1.5 pr-3 whitespace-nowrap">{funding.total.phase1}</td>
            <td className="py-1.5 whitespace-nowrap">{funding.total.phase2}</td>
          </tr>
          <tr className="font-semibold text-pink-800">
            <td className="py-1.5 pr-3">Per adult</td>
            <td className="py-1.5 pr-3 whitespace-nowrap">{funding.perAdult.phase1}</td>
            <td className="py-1.5 whitespace-nowrap">{funding.perAdult.phase2}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-2">
        <SourceLink id={funding.source} />
      </div>
    </div>
  );
}

const CAROUSEL: ChartKey[] = carouselCharts;
/** The track's vertical padding (pt-1 pb-7), added to the active slide's height; the bottom fade sits in the padding. */
const TRACK_PAD_Y = 4 + 28;

export function ChartCarousel() {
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
    'grid h-11 w-11 place-items-center rounded-full bg-white text-sky-800 shadow-md ring-1 ring-sky-100 transition hover:bg-sky-50 disabled:opacity-40 disabled:hover:bg-white';

  return (
    <section aria-roledescription="carousel" aria-label="Trend charts" onKeyDown={onKey}>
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
              <span className={`block h-2.5 rounded-full transition-all ${i === active ? 'w-6 bg-pink-400' : 'w-2.5 bg-sky-200 hover:bg-sky-300'}`} />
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
