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

/** Hand-made photos for specific projects, keyed by slug. Projects without one get the generated pastel photo. */
const ART: Record<string, ComponentType> = {
  'ai-macroeconomics': BubbleCandles,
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
