// Soft pastel illustrations for the walkthrough, keyed by content's `visual`.
import { useId, type ReactNode } from 'react';
import type { Visual } from './page';

const INK = '#475569';
const line = { stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function CloudShape({ x, y, s = 1, fill = '#ffffff', opacity = 1 }: { x: number; y: number; s?: number; fill?: string; opacity?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M10 30a12 12 0 0 1 3-23.5A17 17 0 0 1 45 3a14 14 0 0 1 23 10 10 10 0 0 1-1 17Z"
      fill={fill}
      opacity={opacity}
    />
  );
}

function Scene({ children, ground = '#fce7f3' }: { children: ReactNode; ground?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 320 200" className="h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dbeefe" />
          <stop offset="1" stopColor="#fdf2f8" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="28" fill={`url(#sky${id})`} />
      <CloudShape x={22} y={18} s={0.9} />
      <CloudShape x={232} y={28} s={0.7} opacity={0.9} />
      <path d="M0 160 Q80 138 160 152 T320 148 V172 A28 28 0 0 1 292 200 H28 A28 28 0 0 1 0 172Z" fill={ground} />
      {children}
    </svg>
  );
}

function Person({ x, y, fill = '#f9a8d4', s = 1 }: { x: number; y: number; fill?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-30" r="8" fill="#f3e8ff" {...line} strokeWidth={2} />
      <path d="M-11 0v-10a11 11 0 0 1 22 0V0Z" fill={fill} {...line} strokeWidth={2} />
    </g>
  );
}

function Coin({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#c4b5fd" {...line} strokeWidth={2} />
      <path d={`M${x} ${y - r * 0.45}v${r * 0.9}`} {...line} strokeWidth={1.8} />
    </g>
  );
}

const scenes: Record<Visual, () => ReactNode> = {
  budget: () => (
    <Scene>
      {/* a dignified budget as one stack: home, health and child care at the bottom, cash needs on top */}
      <rect x="168" y="120" width="92" height="34" rx="7" fill="#bae6fd" {...line} strokeWidth={2} />
      <path d="M200 146v-12l14-10 14 10v12" fill="none" {...line} strokeWidth={2} />
      <rect x="168" y="90" width="92" height="30" rx="7" fill="#fbcfe8" {...line} strokeWidth={2} />
      <path d="M214 97v16M206 105h16" {...line} strokeWidth={2.4} />
      <rect x="168" y="64" width="92" height="26" rx="7" fill="#ddd6fe" {...line} strokeWidth={2} />
      <rect x="203" y="70" width="10" height="10" rx="2" fill="#fff" {...line} strokeWidth={1.6} />
      <rect x="215" y="70" width="10" height="10" rx="2" fill="#fde68a" {...line} strokeWidth={1.6} />
      <rect x="168" y="30" width="92" height="34" rx="7" fill="#fff" {...line} strokeWidth={2} />
      <Coin x={196} y={47} r={8} />
      <Coin x={214} y={47} r={8} />
      <Coin x={232} y={47} r={8} />
      <path d="M150 30v124" stroke="#f472b6" strokeWidth={2.5} strokeDasharray="2 6" strokeLinecap="round" />
      <Person x={92} y={160} fill="#ddd6fe" />
    </Scene>
  ),
  split: () => (
    <Scene>
      {/* left: what comes in kind; right: what comes as cash */}
      <rect x="22" y="40" width="150" height="112" rx="18" fill="#fff" opacity="0.85" {...line} strokeWidth={2} />
      <path d="M44 100v-22l18-14 18 14v22Z" fill="#bae6fd" {...line} strokeWidth={2} />
      <rect x="92" y="66" width="32" height="32" rx="8" fill="#fbcfe8" {...line} strokeWidth={2} />
      <path d="M108 72v20M98 82h20" {...line} strokeWidth={2.2} />
      <rect x="136" y="72" width="14" height="14" rx="3" fill="#ddd6fe" {...line} strokeWidth={1.8} />
      <rect x="136" y="86" width="14" height="14" rx="3" fill="#fde68a" {...line} strokeWidth={1.8} />
      <text x="97" y="134" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">in kind</text>
      <path d="M182 96h24" {...line} strokeWidth={2} strokeDasharray="3 5" />
      <Coin x={236} y={78} r={10} />
      <Coin x={262} y={92} r={10} />
      <Coin x={240} y={104} r={10} />
      <text x="252" y="134" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">cash</text>
    </Scene>
  ),
  households: () => (
    <Scene>
      {/* three households, each with its own monthly floor */}
      {[
        { x: 66, h: 40, people: [0] },
        { x: 160, h: 56, people: [-8, 10] },
        { x: 254, h: 84, people: [-16, 0, 16] },
      ].map((g) => (
        <g key={g.x}>
          <rect x={g.x - 22} y={110 - g.h} width="44" height={g.h} rx="7" fill="#c4b5fd" {...line} strokeWidth={2} />
          <text x={g.x} y={104 - g.h} textAnchor="middle" fontSize="14" fontWeight="800" fill="#334155">1</text>
          {g.people.map((dx, i) => (
            <Person key={i} x={g.x + dx} y={160} s={i === 0 ? 0.62 : 0.5} fill={i === 0 ? '#f9a8d4' : '#bae6fd'} />
          ))}
        </g>
      ))}
    </Scene>
  ),
  home: () => (
    <Scene>
      {/* a decent home, and a rent capped at a share of income above the floor */}
      <path d="M56 160v-56l46-38 46 38v56Z" fill="#e0f2fe" {...line} />
      <rect x="90" y="122" width="24" height="38" rx="4" fill="#fbcfe8" {...line} strokeWidth={2} />
      <rect x="66" y="110" width="16" height="14" rx="3" fill="#fff" {...line} strokeWidth={1.8} />
      <rect x="122" y="110" width="16" height="14" rx="3" fill="#fff" {...line} strokeWidth={1.8} />
      {/* gauge */}
      <path d="M190 128a46 46 0 0 1 92 0" fill="none" stroke="#e2e8f0" strokeWidth={12} strokeLinecap="round" />
      <path d="M190 128a46 46 0 0 1 20-38" fill="none" stroke="#a78bfa" strokeWidth={12} strokeLinecap="round" />
      <path d="M236 128l-22-26" {...line} />
      <circle cx="236" cy="128" r="5" fill={INK} />
      <text x="236" y="152" textAnchor="middle" fontSize="13" fontWeight="700" fill="#334155">capped rent</text>
    </Scene>
  ),
  factory: () => (
    <Scene ground="#e0f2fe">
      {/* a home factory: wall panels on a line, a robot arm, and a crane placing a module on site */}
      <path d="M20 150V96l26 16V96l26 16V96l26 16v38Z" fill="#fbcfe8" {...line} />
      <rect x="104" y="138" width="86" height="8" rx="4" fill="#cbd5e1" {...line} strokeWidth={2} />
      <rect x="112" y="116" width="22" height="22" rx="3" fill="#bae6fd" {...line} strokeWidth={2} />
      <rect x="146" y="116" width="22" height="22" rx="3" fill="#bae6fd" {...line} strokeWidth={2} />
      <path d="M150 96l14-14 14 10" {...line} fill="none" />
      <circle cx="150" cy="96" r="5" fill="#f472b6" {...line} strokeWidth={2} />
      <path d="M150 101v15" {...line} strokeWidth={2} />
      <path d="M238 160V50h60M254 50v26" {...line} fill="none" />
      <path d="M238 66l16-16" {...line} strokeWidth={2} />
      <rect x="240" y="76" width="30" height="20" rx="3" fill="#ddd6fe" {...line} strokeWidth={2} />
      <path d="M262 160v-30h34v30" fill="#fff" {...line} />
      <Person x={208} y={160} s={0.62} fill="#fde68a" />
    </Scene>
  ),
  estate: () => (
    <Scene ground="#dcfce7">
      {/* a modest, mixed estate: small buildings in different colours, trees, and an inspection checklist */}
      {[
        { x: 30, w: 56, h: 70, f: '#bae6fd' },
        { x: 94, w: 48, h: 52, f: '#fbcfe8' },
        { x: 150, w: 56, h: 78, f: '#ddd6fe' },
      ].map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={156 - b.h} width={b.w} height={b.h} rx="6" fill={b.f} {...line} strokeWidth={2} />
          {[0, 1].map((r) => (
            <g key={r}>
              <rect x={b.x + 9} y={156 - b.h + 12 + r * 22} width="12" height="10" rx="2" fill="#fff" {...line} strokeWidth={1.5} />
              <rect x={b.x + b.w - 21} y={156 - b.h + 12 + r * 22} width="12" height="10" rx="2" fill="#fff" {...line} strokeWidth={1.5} />
            </g>
          ))}
        </g>
      ))}
      <circle cx="222" cy="130" r="14" fill="#86efac" {...line} strokeWidth={2} />
      <path d="M222 144v14" {...line} strokeWidth={2} />
      <rect x="246" y="62" width="56" height="74" rx="8" fill="#fff" {...line} strokeWidth={2} />
      {[82, 102, 122].map((ly) => (
        <g key={ly}>
          <path d={`M254 ${ly}l4 4 7-8`} fill="none" stroke="#0284c7" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M270 ${ly}h24`} {...line} strokeWidth={2} />
        </g>
      ))}
    </Scene>
  ),
  care: () => (
    <Scene>
      {/* health and child care that fade in gently above the point where help ends: a ramp, not a cliff */}
      <rect x="30" y="52" width="40" height="40" rx="10" fill="#fbcfe8" {...line} strokeWidth={2} />
      <path d="M50 60v24M38 72h24" {...line} strokeWidth={2.6} />
      <rect x="30" y="102" width="18" height="18" rx="3" fill="#bae6fd" {...line} strokeWidth={1.8} />
      <rect x="52" y="102" width="18" height="18" rx="3" fill="#fde68a" {...line} strokeWidth={1.8} />
      <path d="M96 150h70l90-62h40" fill="none" stroke="#a78bfa" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 150h70" stroke="#0284c7" strokeWidth={3.5} strokeLinecap="round" />
      <text x="131" y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369a1">free</text>
      <text x="270" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="#6d28d9">capped</text>
      <Person x={214} y={160} s={0.6} fill="#f9a8d4" />
      <Person x={232} y={160} s={0.42} fill="#bae6fd" />
    </Scene>
  ),
  tiers: () => (
    <Scene>
      {/* dated steps to the full standard; the last one waits for funding */}
      {['Launch', 'Yr 4', 'Yr 8', 'Later'].map((t, i) => (
        <g key={t}>
          <rect
            x={24 + i * 70}
            y={150 - (i + 1) * 24}
            width="66"
            height={(i + 1) * 24 + 6}
            rx="8"
            fill={i === 3 ? '#fff' : ['#bae6fd', '#fbcfe8', '#ddd6fe'][i]}
            {...line}
            strokeWidth={2}
            strokeDasharray={i === 3 ? '5 5' : undefined}
          />
          <text x={57 + i * 70} y={145 - i * 24 - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
            {t}
          </text>
        </g>
      ))}
      <Person x={50} y={126} s={0.5} fill="#fde68a" />
      <Person x={122} y={102} s={0.55} fill="#f9a8d4" />
      <Person x={194} y={78} s={0.55} fill="#bae6fd" />
    </Scene>
  ),
  paying: () => (
    <Scene ground="#e0f2fe">
      {/* a plot of land, profits and all income each pour into one jar */}
      <rect x="18" y="58" width="62" height="34" rx="6" fill="#bbf7d0" {...line} strokeWidth={2} />
      <path d="M30 78l10-10 10 10" fill="none" {...line} strokeWidth={2} />
      <path d="M128 40h40v34h-40Z" fill="#fbcfe8" {...line} strokeWidth={2} />
      <path d="M136 64l8-8 6 5 10-11" fill="none" {...line} strokeWidth={2} />
      <Coin x={262} y={52} r={10} />
      <Coin x={282} y={66} r={10} />
      <path d="M60 94 C90 110 110 120 136 130" stroke="#7dd3fc" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M150 78 V118" stroke="#7dd3fc" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M268 84 C238 104 212 118 182 130" stroke="#7dd3fc" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M118 128h64v34a14 14 0 0 1-14 14h-36a14 14 0 0 1-14-14Z" fill="#e0f2fe" {...line} />
      <path d="M122 146h56v16a10 10 0 0 1-10 10h-36a10 10 0 0 1-10-10Z" fill="#7dd3fc" />
      <rect x="112" y="120" width="76" height="11" rx="5.5" fill="#c4b5fd" {...line} />
    </Scene>
  ),
  limits: () => (
    <Scene>
      {/* a clipboard of accepted limits, each marked half done */}
      <rect x="96" y="30" width="128" height="140" rx="14" fill="#fff" {...line} />
      <rect x="130" y="22" width="60" height="18" rx="7" fill="#c4b5fd" {...line} strokeWidth={2} />
      {[62, 90, 118, 146].map((ly) => (
        <g key={ly}>
          <circle cx="120" cy={ly} r="8" fill="#fff" {...line} strokeWidth={2} />
          <path d={`M120 ${ly - 8}a8 8 0 0 1 0 16Z`} fill="#a78bfa" />
          <path d={`M138 ${ly}h66`} {...line} strokeWidth={2} />
        </g>
      ))}
      <Person x={268} y={160} s={0.75} fill="#f9a8d4" />
    </Scene>
  ),
};

export function Illustration({ visual }: { visual: Visual }) {
  return <>{scenes[visual]()}</>;
}
