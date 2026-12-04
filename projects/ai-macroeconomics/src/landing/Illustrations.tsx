// Soft pastel illustrations for the walkthrough, keyed by content's `visual`.
import { useId, type ReactNode } from 'react';
import type { Visual } from './content';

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
  robot: () => (
    <Scene>
      {/* conveyor of boxes */}
      <rect x="150" y="138" width="150" height="10" rx="5" fill="#cbd5e1" {...line} strokeWidth={2} />
      {[165, 200, 235, 270].map((bx, i) => (
        <rect key={bx} x={bx} y={112 - (i % 2) * 4} width="26" height="24" rx="5" fill={i % 2 ? '#bae6fd' : '#fbcfe8'} {...line} strokeWidth={2} />
      ))}
      {/* robot */}
      <rect x="80" y="70" width="58" height="50" rx="14" fill="#e0f2fe" {...line} />
      <circle cx="98" cy="92" r="5" fill={INK} />
      <circle cx="120" cy="92" r="5" fill={INK} />
      <path d="M100 106q9 6 18 0" {...line} fill="none" />
      <path d="M109 70V56" {...line} />
      <circle cx="109" cy="52" r="5" fill="#f472b6" {...line} strokeWidth={2} />
      <rect x="88" y="120" width="42" height="26" rx="8" fill="#bae6fd" {...line} />
      <path d="M138 128h18" {...line} />
      {/* small person with a small coin */}
      <Person x={40} y={150} s={0.85} fill="#ddd6fe" />
      <Coin x={60} y={128} r={6} />
    </Scene>
  ),
  dividend: () => (
    <Scene>
      <CloudShape x={115} y={20} s={1.3} fill="#fbcfe8" />
      {[60, 120, 180, 240].map((px) => (
        <g key={px}>
          <path d={`M${px + 8} 78v26`} stroke="#f472b6" strokeWidth={2} strokeDasharray="3 5" strokeLinecap="round" />
          <Coin x={px + 8} y={114} r={9} />
          <Person x={px + 8} y={160} fill={px % 120 === 0 ? '#bae6fd' : '#f9a8d4'} s={0.9} />
        </g>
      ))}
    </Scene>
  ),
  account: () => (
    <Scene ground="#e0f2fe">
      {/* three streams into a jar */}
      <path d="M30 70 C70 80 100 110 140 124" stroke="#7dd3fc" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M160 52 V118" stroke="#7dd3fc" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M290 70 C250 80 220 110 180 124" stroke="#7dd3fc" strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* icons: factory, share, land */}
      <path d="M14 70V48l12 8v-8l12 8v-8l12 8v14Z" fill="#fbcfe8" {...line} strokeWidth={2} />
      <rect x="146" y="24" width="28" height="30" rx="5" fill="#fff" {...line} strokeWidth={2} />
      <path d="M152 34h16M152 42h10" {...line} strokeWidth={2} />
      <path d="M272 70l14-18 14 18Z" fill="#bbf7d0" {...line} strokeWidth={2} />
      {/* jar */}
      <path d="M120 128h80v40a18 18 0 0 1-18 18h-44a18 18 0 0 1-18-18Z" fill="#e0f2fe" {...line} />
      <path d="M124 150h72v18a14 14 0 0 1-14 14h-44a14 14 0 0 1-14-14Z" fill="#7dd3fc" />
      <rect x="114" y="120" width="92" height="12" rx="6" fill="#fbcfe8" {...line} />
    </Scene>
  ),
  prices: () => (
    <Scene>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${50 + i * 80} ${50 + i * 26})`}>
          <path d="M0 10 10 0h46v36H10L0 26Z" fill={i === 2 ? '#bbf7d0' : '#fbcfe8'} {...line} />
          <circle cx="12" cy="18" r="3" fill={INK} />
          <path d="M24 12h22M24 22h14" {...line} strokeWidth={2} />
        </g>
      ))}
      <path d="M40 40 C120 60 200 90 280 120" stroke="#f472b6" strokeWidth={3} fill="none" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M270 108l12 13-17 3" {...line} stroke="#db2777" fill="none" />
      {/* basket */}
      <path d="M38 150h56l-8 22H46Z" fill="#bae6fd" {...line} />
      <path d="M50 150q16-22 32 0" {...line} fill="none" />
    </Scene>
  ),
  land: () => (
    <Scene ground="#dcfce7">
      {/* house on a plot */}
      <rect x="34" y="150" width="110" height="14" rx="4" fill="#ddd6fe" opacity="0.8" />
      <path d="M56 150v-34l30-24 30 24v34Z" fill="#fbcfe8" {...line} />
      <rect x="78" y="128" width="16" height="22" rx="3" fill="#fff" {...line} strokeWidth={2} />
      {/* crane building new homes */}
      <path d="M190 160V64h72M206 64v22" {...line} fill="none" />
      <path d="M190 80l16-16" {...line} strokeWidth={2} />
      <rect x="196" y="86" width="20" height="16" rx="3" fill="#bae6fd" {...line} strokeWidth={2} />
      <path d="M220 160v-28h34v28" fill="#e0f2fe" {...line} />
      {/* pylon */}
      <path d="M288 160l-10-60h-6l-10 60M266 118h18M262 106h26" {...line} strokeWidth={2} fill="none" />
    </Scene>
  ),
  band: () => (
    <Scene>
      <rect x="40" y="70" width="240" height="44" rx="14" fill="#bbf7d0" opacity="0.65" />
      <text x="48" y="64" fontSize="13" fontWeight="700" fill="#334155">1–3% band</text>
      <path d="M40 98 C70 80 90 104 120 92 S170 80 200 96 250 86 280 90" stroke="#0284c7" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M40 140h240" {...line} strokeWidth={1.5} strokeDasharray="4 6" />
      {/* small top-up drop */}
      <path d="M236 132c0 0 10 12 10 18a10 10 0 0 1-20 0c0-6 10-18 10-18Z" fill="#7dd3fc" {...line} strokeWidth={2} />
      <path d="M236 128v-10" stroke="#f472b6" strokeWidth={2.5} strokeLinecap="round" />
    </Scene>
  ),
  stages: () => (
    <Scene>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={30 + i * 66} y={150 - i * 26} width="64" height={20 + i * 26} rx="8" fill={['#e0f2fe', '#fbcfe8', '#e0f2fe', '#fbcfe8'][i]} {...line} strokeWidth={2} />
          <circle cx={62 + i * 66} cy={128 - i * 26} r="14" fill="#fff" {...line} strokeWidth={2} />
          <text x={62 + i * 66} y={133 - i * 26} textAnchor="middle" fontSize="14" fontWeight="700" fill="#334155">
            {i + 1}
          </text>
        </g>
      ))}
      <Person x={283} y={72} s={0.6} fill="#ddd6fe" />
    </Scene>
  ),
  bridge: () => (
    <Scene ground="#dcfce7">
      <path d="M0 168 Q160 150 320 170 V200 H0Z" fill="#7dd3fc" opacity="0.8" />
      <path d="M40 150 Q160 70 280 150" fill="none" {...line} strokeWidth={4} />
      <path d="M40 150 Q160 92 280 150" fill="none" stroke="#fbcfe8" strokeWidth={10} strokeLinecap="round" />
      {[80, 120, 160, 200, 240].map((bx) => (
        <path key={bx} d={`M${bx} ${150 - (1 - ((bx - 160) / 120) ** 2) * 56}v${18 + (1 - ((bx - 160) / 120) ** 2) * 10}`} {...line} strokeWidth={2} />
      ))}
      <Person x={150} y={98} s={0.75} fill="#bae6fd" />
    </Scene>
  ),
  shield: () => (
    <Scene>
      <path d="M160 40l52 18v36c0 34-24 54-52 66-28-12-52-32-52-66V58Z" fill="#e0f2fe" {...line} strokeWidth={3} />
      <path d="M160 52l40 14v28c0 26-18 42-40 52Z" fill="#fbcfe8" opacity="0.8" />
      <rect x="144" y="94" width="32" height="26" rx="6" fill="#fff" {...line} />
      <path d="M150 94v-8a10 10 0 0 1 20 0v8" fill="none" {...line} />
      <circle cx="160" cy="106" r="3" fill={INK} />
    </Scene>
  ),
  funding: () => (
    <Scene>
      {[
        { x: 90, layers: [26, 14, 6] },
        { x: 190, layers: [30, 26, 12] },
      ].map((col, ci) => {
        let top = 160;
        return (
          <g key={ci}>
            {col.layers.map((h, li) => {
              top -= h * 1.6;
              return <rect key={li} x={col.x} y={top} width="50" height={h * 1.6 - 2} rx="6" fill={['#7dd3fc', '#f9a8d4', '#bbf7d0'][li]} {...line} strokeWidth={2} />;
            })}
          </g>
        );
      })}
      <path d="M150 120q20-20 34-6" {...line} fill="none" stroke="#db2777" />
      <path d="M178 106l8 9-11 2" {...line} fill="none" stroke="#db2777" />
      <Person x={56} y={160} s={0.7} fill="#f9a8d4" />
      <Person x={276} y={160} s={0.7} fill="#bae6fd" />
    </Scene>
  ),
};

export function Illustration({ visual }: { visual: Visual }) {
  return <>{scenes[visual]()}</>;
}
