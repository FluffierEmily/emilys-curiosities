import type { ComponentType } from 'react';
import { glyph, photo } from './decor';

const INK = '#5d4a66';
const UP = '#8fd3ae';
const DOWN = '#f28aa8';

/** Closing prices (0–100): an exponential climb, then one candle that gives it all back. */
const CLOSES = [4, 5, 6.5, 6, 7.5, 9.5, 12, 15, 19.5, 25, 32, 41, 53, 69, 90, 3];

/** Candlestick chart that rises exponentially and then implodes in a single candle. Fills a 200×176 photo. */
function BubbleCandles() {
  const W = 200;
  const H = 176;
  const step = W / (CLOSES.length + 1);
  const y = (price: number) => H - 14 - price * 1.62;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
      {/* Background and grid bleed past the viewBox so wider frames stay filled; the frame clips them. */}
      <rect x={-W} width={W * 3} height={H} fill="#fdf6fb" />
      {[34, 70, 106, 142].map((gy) => (
        <line key={gy} x1={-W} x2={W * 2} y1={gy} y2={gy} stroke={INK} strokeOpacity="0.08" strokeDasharray="3 4" />
      ))}
      {CLOSES.map((close, i) => {
        const open = i === 0 ? 3 : CLOSES[i - 1];
        const up = close >= open;
        const crash = i === CLOSES.length - 1;
        const top = y(Math.max(open, close));
        const bottom = y(Math.min(open, close));
        const wick = crash ? 4 : 1.5 + Math.abs(close - open) * 0.15;
        const cx = step * (i + 1);
        const width = crash ? 9 : 7;
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={top - wick * 1.62} y2={bottom + 1.5 * 1.62} stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
            <rect
              x={cx - width / 2}
              y={top}
              width={width}
              height={Math.max(bottom - top, 1.5)}
              rx="1.5"
              fill={up ? UP : DOWN}
              stroke={INK}
              strokeWidth="1.2"
            />
          </g>
        );
      })}
    </svg>
  );
}

type Point = [number, number];
type BodyState = 'empty' | 'fresh' | 'due';

/** Corners written like an SVG polygon: "x,y x,y …". */
function corners(list: string): Point[] {
  return list.split(' ').map((pair) => pair.split(',').map(Number) as Point);
}

/** The figure's left-side parts are mirror images of the right-side ones. */
function mirror(points: Point[]): Point[] {
  return points.map(([x, y]): Point => [300 - x, y]).reverse();
}

/** A closed path through the points with each corner rounded off. */
function roundedPath(points: Point[], radius = 9): string {
  const n = points.length;
  const toward = ([x, y]: Point, [tx, ty]: Point): Point => {
    const t = Math.min(radius / Math.hypot(tx - x, ty - y), 0.5);
    return [x + (tx - x) * t, y + (ty - y) * t];
  };
  const parts = points.map((corner, i) => {
    const from = toward(corner, points[(i - 1 + n) % n]);
    const to = toward(corner, points[(i + 1) % n]);
    return `${i === 0 ? 'M' : 'L'}${from.join(' ')} Q${corner.join(' ')} ${to.join(' ')}`;
  });
  return `${parts.join(' ')} Z`;
}

// The same shapes as the measurement tracker's body figure (projects/measurement-tracker/src/components/BodyFigure.tsx).
const UPPER_ARM = corners('62,157 96,157 84,246 50,246');
const FOREARM = corners('50,250 84,250 72,336 44,336');
const THIGH = corners('102,344 148,344 144,448 112,448');
const CALF = corners('112,456 144,456 147,490 140,560 120,560 109,490');

/** Each part in the state it's shown in, as if a few measurements were already logged. */
const BODY_PARTS: [Point[], BodyState][] = [
  [corners('136,82 164,82 168,108 132,108'), 'empty'],
  [corners('128,112 172,112 214,116 234,130 236,148 228,153 72,153 64,148 66,130 86,116'), 'empty'],
  [corners('100,157 200,157 194,226 106,226'), 'fresh'],
  [corners('107,230 193,230 190,282 110,282'), 'fresh'],
  [corners('110,286 190,286 204,322 198,340 102,340 96,322'), 'due'],
  [UPPER_ARM, 'fresh'],
  [mirror(UPPER_ARM), 'fresh'],
  [FOREARM, 'empty'],
  [mirror(FOREARM), 'empty'],
  [THIGH, 'due'],
  [mirror(THIGH), 'due'],
  [CALF, 'empty'],
  [mirror(CALF), 'empty'],
];

// The tracker's light-theme colours: slate before the first measurement, violet when measured, amber when due again.
const BODY_COLORS: Record<BodyState, { fill: string; stroke: string }> = {
  empty: { fill: '#f1f5f9', stroke: '#94a3b8' },
  fresh: { fill: '#ddd6fe', stroke: '#8b5cf6' },
  due: { fill: '#fef3c7', stroke: '#f59e0b' },
};

/** The measurement tracker's body figure, with the weight under its feet. Fills a 200×176 photo. */
function BodyFigure() {
  return (
    <svg viewBox="0 -12 300 678" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
      {/* The background bleeds past the viewBox so the wide frame stays filled; the frame clips it. */}
      <rect x={-900} y={-12} width={2100} height={678} fill="#f8fafc" />
      <g fill="#cbd5e1" fillOpacity="0.7">
        <ellipse cx="150" cy="44" rx="28" ry="34" />
        <ellipse cx="57" cy="350" rx="11" ry="13" />
        <ellipse cx="243" cy="350" rx="11" ry="13" />
        <ellipse cx="127" cy="570" rx="18" ry="8" />
        <ellipse cx="173" cy="570" rx="18" ry="8" />
      </g>
      {/* Twice the tracker's 1.5 so the outlines stay visible at polaroid size. */}
      <g strokeWidth="3">
        {BODY_PARTS.map(([points, state], i) => (
          <path key={i} d={roundedPath(points)} {...BODY_COLORS[state]} />
        ))}
        <g {...BODY_COLORS.fresh}>
          <path d="M133 600 A17 16 0 0 1 167 600 L158 600 A8 8 0 0 0 142 600 Z" />
          <path d={roundedPath(corners('119,600 181,600 199,648 101,648'), 8)} />
        </g>
      </g>
    </svg>
  );
}

/** Hand-made photos for specific projects, keyed by slug. Projects without one get the generated pastel photo. */
const ART: Record<string, ComponentType> = {
  'ai-macroeconomics': BubbleCandles,
  'measurement-tracker': BodyFigure,
};

/** The picture inside a project's polaroid frame. */
export function PolaroidPhoto({ slug }: { slug: string }) {
  const Art = ART[slug];
  return (
    <div
      aria-hidden="true"
      className="relative grid h-44 place-items-center overflow-hidden"
      style={Art ? undefined : { background: photo(slug) }}
    >
      {Art ? (
        <Art />
      ) : (
        <span className="text-6xl text-white drop-shadow-[0_2px_6px_rgb(93_74_102/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
          {glyph(slug)}
        </span>
      )}
      <span className="absolute inset-0 bg-linear-to-br from-white/35 via-transparent to-transparent" />
    </div>
  );
}
