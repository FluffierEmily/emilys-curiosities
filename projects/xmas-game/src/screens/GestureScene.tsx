import type { ReactNode } from 'react';
import type { Sprite } from '../art/sprite';
import { PLAYER_DETAIL, PLAYER_RUNS, PLAYER_TURNS } from '../art/sprites/player';
import { SpritePixels } from './ItemPicture';

// One small moving picture for each control: a thumb, or its key, and what she does. The drawing
// tells the move while it stands still too, for reduced motion; `index.css` animates it.

export type Move = 'run' | 'dash' | 'curl';

const RED = '#d0262b';
const BLUE = '#2563a8';
const DARK = '#2b3440';
/** The way of the thumb, and the way of her. */
const THUMB_FROM = 46;
const THUMB_TO = 74;
const HER_FROM = 24;
const HER_TO = 96;
const HER_Y = 25;

function Pixels({ sprite }: { sprite: Sprite }) {
  return (
    <g transform={`scale(${1 / PLAYER_DETAIL}) translate(${-sprite.anchorX} ${-sprite.anchorY})`} shapeRendering="crispEdges">
      <SpritePixels sprite={sprite} />
    </g>
  );
}

/** A thumb that comes in from the lower edge, with its tip at (`x`, 48). `move` picks its animation. */
function Thumb({ x, move }: { x: number; move: Move }) {
  return (
    <g transform={`translate(${x} 48)`}>
      <g className={`thumb-${move}`}>
        <circle className={`touch-${move}`} r="11" fill={BLUE} fillOpacity="0.25" />
        <path d="M-7 30V0a7 7 0 0 1 14 0V30" fill="#fff" stroke={DARK} strokeWidth="1.5" />
        <path d="M-3.5 1V-0.5a3.5 3.5 0 0 1 7 0V1z" fill="none" stroke={DARK} strokeOpacity="0.5" />
      </g>
    </g>
  );
}

/** The way of the thumb. A flick has two heads. */
function ThumbWay({ flick }: { flick: boolean }) {
  return (
    <path
      d={`M${THUMB_FROM} 48H${THUMB_TO + 16}m-5 -5l5 5l-5 5${flick ? 'm6 -10l5 5l-5 5' : ''}`}
      fill="none"
      stroke={BLUE}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Keys side by side round (60, 50). */
function Keys({ labels, move }: { labels: string[]; move: Move }) {
  const width = labels.length > 1 ? 14 : 46;
  const left = 60 - (labels.length * (width + 2) - 2) / 2;
  return (
    <g className={`key-${move}`}>
      {labels.map((label, i) => (
        <g key={label} transform={`translate(${left + i * (width + 2)} 43)`}>
          <rect width={width} height="14" rx="2.5" fill="#fff" stroke={DARK} strokeWidth="1.5" />
          <text x={width / 2} y="10" textAnchor="middle" fontSize="8" fontWeight="600" fill={DARK}>
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}

const KEYS: Record<Move, string[]> = { run: ['W', 'A', 'S', 'D'], dash: ['Space'], curl: ['Shift'] };

const HER: Record<Move, ReactNode> = {
  run: (
    <g transform={`translate(${HER_TO} ${HER_Y})`}>
      <g className="her-run">
        {PLAYER_RUNS[0]!.map((frame, i) => (
          <g key={i} className="run-frame" style={{ animationDelay: `${i * 0.08}s` }}>
            <Pixels sprite={frame} />
          </g>
        ))}
      </g>
    </g>
  ),
  dash: (
    <>
      {[HER_FROM, HER_FROM + 22, HER_FROM + 44].map((x, i) => (
        <g key={x} transform={`translate(${x} ${HER_Y})`} opacity={0.15 + i * 0.12}>
          <g className="dash-ghost">
            <Pixels sprite={PLAYER_TURNS[0]!} />
          </g>
        </g>
      ))}
      <g transform={`translate(${HER_TO} ${HER_Y})`}>
        <g className="her-dash">
          <Pixels sprite={PLAYER_TURNS[0]!} />
        </g>
      </g>
    </>
  ),
  curl: (
    <g transform="translate(60 19)">
      <circle className="curl-burst" r="26" fill="none" stroke={DARK} strokeWidth="2" opacity="0" />
      <g className="curl-ball">
        <circle r="5" fill="#fff" stroke={DARK} />
        <path d="M-3 -5h6v3h-6z" fill="#16110e" />
        <path d="M-4 -1h8v2h-8zM-6 0h2v1h-2z" fill={RED} />
        <circle r="12" fill="none" stroke={DARK} strokeOpacity="0.3" strokeWidth="4" />
        {/* The ring round her fills with the charge, as in the game. */}
        <circle className="curl-charge" r="12" fill="none" stroke={RED} strokeWidth="2" pathLength="1" strokeDasharray="1" strokeDashoffset="0.25" transform="rotate(-90)" />
      </g>
      <g className="curl-stand">
        <g transform="translate(0 6)">
          <Pixels sprite={PLAYER_TURNS[1]!} />
        </g>
      </g>
    </g>
  ),
};

/** What her thumb does, or which key, and what she does then. */
export function GestureScene({ move, touch }: { move: Move; touch: boolean }) {
  return (
    <svg viewBox="0 0 120 64" className="block w-full rounded-md bg-[#e4ebf3]" data-testid={`gesture-${move}`} aria-hidden="true">
      {HER[move]}
      {touch ? (
        <>
          {move !== 'curl' && <ThumbWay flick={move === 'dash'} />}
          <Thumb x={move === 'curl' ? 60 : THUMB_FROM} move={move} />
        </>
      ) : (
        <Keys labels={KEYS[move]} move={move} />
      )}
    </svg>
  );
}
