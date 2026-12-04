// the policy package as an illustrated garden / stream map.
import { useState } from 'react';
import { flows, type NodeId } from './content';
import { flowsFor, mapRole, nodeName, nodeView } from './data';
import { CloudShape } from './Illustrations';

const VW = 1000;
const VH = 720;

type Side = 'right' | 'left' | 'below' | 'above';
const NODES: { id: NodeId; x: number; y: number; side: Side }[] = [
  { id: 'P5', x: 255, y: 105, side: 'right' },
  { id: 'P7', x: 470, y: 80, side: 'right' },
  { id: 'P3', x: 690, y: 100, side: 'right' },
  { id: 'P2', x: 895, y: 240, side: 'below' },
  { id: 'P6', x: 105, y: 222, side: 'below' },
  { id: 'ACCOUNT', x: 500, y: 330, side: 'below' },
  { id: 'P9', x: 262, y: 345, side: 'left' },
  { id: 'P1', x: 385, y: 482, side: 'right' },
  { id: 'P8', x: 255, y: 578, side: 'below' },
  { id: 'HOUSEHOLDS', x: 100, y: 612, side: 'below' },
  { id: 'P4', x: 770, y: 442, side: 'right' },
  { id: 'FIRMS', x: 850, y: 612, side: 'left' },
];

/** One drawn path and signpost position per entry in content.flows (matched by from→to). */
const ROUTES: Record<string, { d: string; sign: [number, number]; water?: boolean; later?: boolean }> = {
  'P3>ACCOUNT': { d: 'M690 125 C680 200 640 245 598 282', sign: [628, 205], water: true },
  'P2>ACCOUNT': { d: 'M880 262 C810 282 730 300 668 318', sign: [748, 322], water: true },
  'P5>ACCOUNT': { d: 'M262 130 C300 205 360 250 405 290', sign: [282, 244], water: true },
  'P7>ACCOUNT': { d: 'M470 105 C468 165 485 215 492 252', sign: [548, 172], water: true, later: true },
  'ACCOUNT>P1': { d: 'M430 398 C410 425 395 445 388 462', sign: [478, 440], water: true },
  'P9>P1': { d: 'M282 364 C315 395 345 430 366 466', sign: [298, 428] },
  'P1>HOUSEHOLDS': { d: 'M378 500 C345 540 300 560 255 575 S170 598 135 606', sign: [334, 522], water: true },
  'P8>HOUSEHOLDS': { d: 'M240 592 C215 615 185 628 132 628', sign: [176, 548] },
  'HOUSEHOLDS>FIRMS': { d: 'M150 650 C360 700 620 700 820 640', sign: [372, 668] },
  'FIRMS>HOUSEHOLDS': { d: 'M820 662 C620 714 360 714 150 668', sign: [602, 704] },
  'P4>FIRMS': { d: 'M782 468 C795 515 815 555 836 588', sign: [700, 532] },
  'P3>P4': { d: 'M712 120 C800 210 800 330 778 414', sign: [852, 180] },
  'FIRMS>P2': { d: 'M872 590 C945 500 955 360 905 272', sign: [946, 510] },
  'P6>P5': { d: 'M125 196 C160 150 195 125 230 112', sign: [152, 128] },
};

const KIND_STYLE = {
  money: { stroke: '#38bdf8', width: 5, dash: '10 8' },
  rule: { stroke: '#f472b6', width: 3, dash: '2 8' },
  goods: { stroke: '#f59e0b', width: 4, dash: '12 8' },
} as const;

const pct = (x: number, y: number) => ({ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%` });

function NodeGlyph({ id }: { id: NodeId }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (id === 'ACCOUNT')
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M3 14c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v7m-3-3 3 3 3-3" />
      </svg>
    );
  if (id === 'HOUSEHOLDS')
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M4 11 12 4l8 7v9H4Z M10 20v-5h4v5" />
      </svg>
    );
  if (id === 'FIRMS')
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M3 9h18l-2-5H5Z M5 9v11h14V9 M10 20v-6h4v6" />
      </svg>
    );
  return <span className="text-[0.8rem] font-bold tracking-tight">{id}</span>;
}

function Pin({ id, x, y, side, onOpen, onHover, dim }: { id: NodeId; x: number; y: number; side: Side; onOpen: (id: NodeId) => void; onHover: (id: NodeId | null) => void; dim: boolean }) {
  const actor = !id.startsWith('P');
  const place: Record<Side, string> = {
    right: 'left-0 top-0 -translate-y-1/2 -ml-[19px] md:-ml-[22px] flex-row',
    left: 'right-0 top-0 -translate-y-1/2 -mr-[19px] md:-mr-[22px] flex-row-reverse',
    below: 'left-0 top-0 -translate-x-1/2 -mt-[19px] md:-mt-[22px] flex-col',
    above: 'left-0 bottom-0 -translate-x-1/2 -mb-[19px] md:-mb-[22px] flex-col-reverse',
  };
  return (
    <div className="absolute h-0 w-0" style={pct(x, y)}>
      <button
        type="button"
        onClick={() => onOpen(id)}
        onPointerEnter={() => onHover(id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(id)}
        onBlur={() => onHover(null)}
        aria-label={`${nodeName(id)} (${mapRole[id]}). Open details`}
        className={`group absolute flex items-center gap-1.5 rounded-full transition-opacity focus-visible:outline-none ${place[side]} ${dim ? 'opacity-60' : 'opacity-100'}`}
      >
        <span
          className={`grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full shadow-[0_6px_14px_-4px_rgba(30,64,120,0.45)] ring-[3px] ring-white transition group-hover:scale-110 group-focus-visible:scale-110 group-focus-visible:ring-sky-700 md:h-11 md:w-11 ${
            actor ? 'bg-pink-400 text-slate-950' : 'bg-sky-600 text-white'
          }`}
        >
          <NodeGlyph id={id} />
        </span>
        <span
          aria-hidden
          className={`hidden w-max max-w-[11rem] rounded-2xl bg-white/95 px-2.5 py-1 text-left text-xs leading-tight font-semibold text-slate-800 shadow-sm ring-1 ring-sky-100 transition group-hover:bg-pink-50 group-hover:ring-pink-200 md:block ${
            side === 'below' || side === 'above' ? 'text-center' : ''
          }`}
        >
          {nodeName(id)}
        </span>
      </button>
    </div>
  );
}

function Scenery() {
  return (
    <>
      <defs>
        <linearGradient id="vc-lake" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bae6fd" />
          <stop offset="1" stopColor="#7dd3fc" />
        </linearGradient>
        <radialGradient id="vc-meadow" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#fffafc" />
          <stop offset="1" stopColor="#fde7f1" />
        </radialGradient>
      </defs>
      <rect width={VW} height={VH} rx="36" fill="url(#vc-meadow)" />
      {/* soft meadow patches */}
      <ellipse cx="170" cy="420" rx="150" ry="90" fill="#ecfdf5" />
      <ellipse cx="820" cy="360" rx="140" ry="110" fill="#f0f9ff" />
      <ellipse cx="520" cy="610" rx="230" ry="70" fill="#ecfdf5" opacity="0.8" />
      {/* hills behind the springs */}
      {[
        [255, 118, 70],
        [470, 92, 62],
        [690, 112, 70],
        [895, 252, 62],
      ].map(([x, y, r]) => (
        <g key={x}>
          <path d={`M${x - r} ${y + 14} Q${x} ${y - r} ${x + r} ${y + 14} Z`} fill="#fbcfe8" />
          <ellipse cx={x} cy={y + 14} rx={r * 0.55} ry="9" fill="#7dd3fc" />
          <path d={`M${x - 10} ${y + 13} q10 -6 20 0`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* the lake */}
      <ellipse cx="500" cy="338" rx="186" ry="92" fill="#e0f2fe" />
      <ellipse cx="500" cy="336" rx="168" ry="80" fill="url(#vc-lake)" />
      {[
        [430, 318],
        [570, 356],
        [540, 300],
      ].map(([x, y]) => (
        <path key={x} d={`M${x - 16} ${y} q8 -6 16 0 t16 0`} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
      ))}
      {/* guardrail wall along the shore (P9) */}
      <path d="M322 300 C300 340 318 390 372 418" stroke="#cbd5e1" strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="16 4" />
      <path d="M322 300 C300 340 318 390 372 418" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
      {/* windmill (P6) */}
      <g transform="translate(105 160)">
        <path d="M-14 46 L-8 0 H8 L14 46 Z" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        <rect x="-4" y="30" width="8" height="16" rx="2" fill="#fbcfe8" />
        <g className="vc-spin">
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x="-3" y="-36" width="6" height="34" rx="3" fill="#f9a8d4" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        </g>
      </g>
      {/* lighthouse (P4) */}
      <g transform="translate(770 392)">
        <path d="M-12 40 L-7 -10 H7 L12 40 Z" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
        <path d="M-10 18 H10 L11 28 H-11 Z M-8 -2 H8 L9 6 H-9 Z" fill="#f9a8d4" />
        <rect x="-8" y="-22" width="16" height="12" rx="3" fill="#fde68a" stroke="#94a3b8" strokeWidth="2" />
        <path d="M8 -16 L70 -36 V4 Z" fill="#fde68a" opacity="0.35" />
      </g>
      {/* fountain (P1) */}
      <g transform="translate(385 448)">
        <ellipse cx="0" cy="16" rx="26" ry="8" fill="#bae6fd" stroke="#94a3b8" strokeWidth="2" />
        <path d="M0 14 V-4 M0 -4 q-10 2 -14 12 M0 -4 q10 2 14 12" stroke="#38bdf8" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      {/* road between village and market */}
      <path d="M150 660 C360 708 620 708 820 652" stroke="#fdf2e9" strokeWidth="34" fill="none" strokeLinecap="round" />
      <path d="M150 660 C360 708 620 708 820 652" stroke="#fcd9b6" strokeWidth="2" fill="none" strokeDasharray="2 14" strokeLinecap="round" />
      {/* village (households) */}
      {[
        [60, 560, '#fbcfe8'],
        [100, 545, '#bae6fd'],
        [142, 562, '#fde68a'],
        [30, 600, '#ddd6fe'],
      ].map(([x, y, c]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="M-15 22 V2 L0 -12 L15 2 V22 Z" fill={c as string} stroke="#94a3b8" strokeWidth="2" strokeLinejoin="round" />
          <rect x="-4" y="10" width="8" height="12" rx="2" fill="#fff" />
        </g>
      ))}
      {/* market town (firms) */}
      {[
        [800, 550],
        [850, 540],
        [900, 556],
        [920, 640],
      ].map(([x, y], i) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect x="-18" y="0" width="36" height="26" rx="3" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
          <path d="M-22 0 H22 L18 -12 H-18 Z" fill={i % 2 ? '#bae6fd' : '#f9a8d4'} stroke="#94a3b8" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-12 -12 V0 M0 -12 V0 M12 -12 V0" stroke="#fff" strokeWidth="3" />
        </g>
      ))}
      {/* trees */}
      {[
        [60, 330],
        [180, 470],
        [600, 470],
        [640, 560],
        [960, 120],
        [560, 40],
        [40, 90],
        [700, 260],
        [330, 170],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - 2} y={y} width="4" height="12" rx="2" fill="#d6a77a" />
          <circle cx={x} cy={y - 4} r="12" fill="#bbf7d0" />
          <circle cx={x - 4} cy={y - 8} r="4" fill="#dcfce7" />
        </g>
      ))}
      {/* drifting clouds */}
      <g className="vc-drift" opacity="0.9">
        <CloudShape x={560} y={8} s={1.1} />
        <CloudShape x={20} y={440} s={0.9} />
        <CloudShape x={880} y={20} s={0.8} />
      </g>
    </>
  );
}

export function MapDiagram({ onOpen }: { onOpen: (id: NodeId) => void }) {
  const [hover, setHover] = useState<NodeId | null>(null);
  const related = (f: (typeof flows)[number]) => !hover || f.from === hover || f.to === hover;

  return (
    <div>
      <div className="relative w-full overflow-hidden rounded-[2.25rem] shadow-[0_24px_60px_-28px_rgba(30,90,160,0.5)] ring-4 ring-white" style={{ aspectRatio: `${VW} / ${VH}` }}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <Scenery />
          {flows.map((f) => {
            const r = ROUTES[`${f.from}>${f.to}`];
            if (!r) return null;
            const st = KIND_STYLE[f.kind];
            const on = related(f);
            return (
              <g key={`${f.from}>${f.to}`} opacity={on ? 1 : 0.25} className="transition-opacity duration-300">
                {r.water ? (
                  <>
                    <path d={r.d} stroke="#bae6fd" strokeWidth={r.later ? 12 : 18} fill="none" strokeLinecap="round" strokeDasharray={r.later ? '18 10' : undefined} />
                    <path d={r.d} stroke="#7dd3fc" strokeWidth={r.later ? 6 : 9} fill="none" strokeLinecap="round" strokeDasharray={r.later ? '18 10' : undefined} />
                    <path className="vc-flow" d={r.d} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeDasharray="6 18" />
                  </>
                ) : (
                  <path className="vc-flow" d={r.d} stroke={st.stroke} strokeWidth={st.width} fill="none" strokeLinecap="round" strokeDasharray={st.dash} />
                )}
              </g>
            );
          })}
        </svg>
        {/* signposts: flow labels (desktop only; the list below repeats them on mobile) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          {flows.map((f) => {
            const r = ROUTES[`${f.from}>${f.to}`];
            if (!r) return null;
            const on = related(f);
            return (
              <span
                key={`s-${f.from}>${f.to}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border-b-2 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shadow-sm transition-opacity duration-300 ${
                  f.kind === 'money' ? 'border-sky-300 bg-white/95 text-sky-900' : f.kind === 'rule' ? 'border-pink-300 bg-white/95 text-pink-900' : 'border-amber-300 bg-white/95 text-amber-900'
                } ${on ? 'opacity-100' : 'opacity-30'}`}
                style={pct(r.sign[0], r.sign[1])}
              >
                {f.label}
              </span>
            );
          })}
        </div>
        {NODES.map((n) => (
          <Pin key={n.id} {...n} onOpen={onOpen} onHover={setHover} dim={!!hover && hover !== n.id && !flows.some((f) => related(f) && (f.from === n.id || f.to === n.id))} />
        ))}
      </div>

      {/* legend */}
      <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-700">
        <li className="flex items-center gap-2">
          <svg aria-hidden width="34" height="12">
            <path d="M2 6h30" stroke="#7dd3fc" strokeWidth="8" strokeLinecap="round" />
          </svg>
          Stream: money flowing
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden width="34" height="12">
            <path d="M2 6h30" stroke="#f472b6" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
          </svg>
          Dotted trail: rules and support
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden width="34" height="12">
            <path d="M2 6h30" stroke="#f59e0b" strokeWidth="4" strokeDasharray="10 6" strokeLinecap="round" />
          </svg>
          Road: goods
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-4 w-4 rounded-full bg-sky-600 ring-2 ring-white" /> Policy
          <span aria-hidden className="ml-2 inline-block h-4 w-4 rounded-full bg-pink-400 ring-2 ring-white" /> Part of the economy
        </li>
      </ul>

      {/* mobile: every node as a list */}
      <div className="mt-6 md:hidden">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Every place on the map</h3>
        <ul className="space-y-2.5">
          {NODES.map(({ id }) => {
            const v = nodeView(id);
            const { incoming, outgoing } = flowsFor(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onOpen(id)}
                  className="flex w-full items-start gap-3 rounded-3xl bg-white/90 p-3.5 text-left shadow-sm ring-1 ring-sky-100 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-sky-600"
                >
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${id.startsWith('P') ? 'bg-sky-600 text-white' : 'bg-pink-400 text-slate-950'}`}>
                    <NodeGlyph id={id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-pink-800">{mapRole[id]}</span>
                    <span className="block font-semibold text-slate-900">{v.name}</span>
                    <span className="block text-sm text-slate-600">{v.tagline}</span>
                    {(incoming.length > 0 || outgoing.length > 0) && (
                      <span className="mt-1.5 block text-xs text-slate-600">
                        {[...incoming.map((f) => `← ${f.label}`), ...outgoing.map((f) => `→ ${f.label}`)].join(' · ')}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
