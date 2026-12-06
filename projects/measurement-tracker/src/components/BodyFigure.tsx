import type { KeyboardEvent } from 'react';
import { PARTS, type PartId } from '../data/parts';
import type { SeriesStatus } from '../data/status';

/** Tape bands drawn across the figure. The figure faces you, so the person's left is on your right. */
const BANDS: { id: PartId; x1: number; x2: number; y: number }[] = [
  { id: 'neck', x1: 108, x2: 132, y: 84 },
  { id: 'shoulders', x1: 62, x2: 178, y: 106 },
  { id: 'chest', x1: 72, x2: 168, y: 138 },
  { id: 'waist', x1: 84, x2: 156, y: 194 },
  { id: 'hips', x1: 76, x2: 164, y: 242 },
  { id: 'upperArmR', x1: 47, x2: 75, y: 152 },
  { id: 'upperArmL', x1: 165, x2: 193, y: 152 },
  { id: 'forearmR', x1: 41, x2: 65, y: 236 },
  { id: 'forearmL', x1: 175, x2: 199, y: 236 },
  { id: 'thighR', x1: 79, x2: 118, y: 300 },
  { id: 'thighL', x1: 122, x2: 161, y: 300 },
  { id: 'calfR', x1: 83, x2: 109, y: 402 },
  { id: 'calfL', x1: 131, x2: 157, y: 402 },
];

/** Limbs as thick round-capped strokes: [path, width]. Mirrored for the other side. */
const LIMBS: [string, number][] = [
  ['M70 112 L60 200', 26],
  ['M60 200 L52 280', 21],
  ['M100 262 L98 360', 40],
  ['M98 360 L96 448', 28],
];

const TORSO =
  'M110 90 L130 90 C150 92 166 96 172 108 L166 150 C162 172 156 186 154 196 C160 214 168 236 166 258 L164 272 L76 272 L74 258 C72 236 80 214 86 196 C84 186 78 172 74 150 L68 108 C74 96 90 92 110 90 Z';

interface Props {
  status: Record<PartId, SeriesStatus>;
  selected: PartId | null;
  onSelect: (id: PartId) => void;
}

export function BodyFigure({ status, selected, onSelect }: Props) {
  const onKey = (event: KeyboardEvent, id: PartId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(id);
    }
  };

  return (
    <svg
      viewBox="0 0 240 480"
      className="mx-auto h-[min(68vh,560px)] w-auto max-w-full"
      role="group"
      aria-label="Body figure. Choose a body part to measure."
    >
      <g className="fill-slate-200 stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-800" aria-hidden="true">
        <ellipse cx="120" cy="46" rx="24" ry="30" />
        <rect x="110" y="68" width="20" height="26" rx="6" />
        <path d={TORSO} />
        {LIMBS.map(([d, w]) => (
          <g key={d} fill="none" strokeLinecap="round" strokeWidth={w}>
            <path d={d} />
            <path d={d} transform="translate(240 0) scale(-1 1)" />
          </g>
        ))}
        <circle cx="50" cy="296" r="11" />
        <circle cx="190" cy="296" r="11" />
        <ellipse cx="94" cy="464" rx="15" ry="8" />
        <ellipse cx="146" cy="464" rx="15" ry="8" />
      </g>

      <text x="24" y="470" className="fill-slate-400 text-[11px] font-medium dark:fill-slate-500" aria-hidden="true">
        R
      </text>
      <text
        x="216"
        y="470"
        textAnchor="end"
        className="fill-slate-400 text-[11px] font-medium dark:fill-slate-500"
        aria-hidden="true"
      >
        L
      </text>

      {BANDS.map(({ id, x1, x2, y }) => {
        const state = status[id];
        const isSelected = selected === id;
        return (
          <g
            key={id}
            role="button"
            tabIndex={0}
            aria-label={`${PARTS[id].name}${state === 'due' ? ', due' : state === 'empty' ? ', not measured yet' : ''}`}
            aria-pressed={isSelected}
            data-part={id}
            data-status={state}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => onKey(event, id)}
            className="group cursor-pointer outline-none"
          >
            {/* Generous invisible hit area: the band itself is only 6px tall. */}
            <rect x={x1 - 6} y={y - 13} width={x2 - x1 + 12} height={26} fill="transparent" />
            {isSelected && (
              <rect x={x1 - 4} y={y - 8} width={x2 - x1 + 8} height={16} rx="8" className="fill-violet-500/20" />
            )}
            <rect
              x={x1}
              y={y - 3}
              width={x2 - x1}
              height={6}
              rx="3"
              strokeWidth="1.5"
              strokeDasharray={state === 'empty' ? '3 3' : undefined}
              className={
                state === 'empty'
                  ? 'fill-transparent stroke-slate-400 group-hover:stroke-violet-500 group-focus-visible:stroke-violet-500 dark:stroke-slate-500'
                  : state === 'due'
                    ? 'fill-amber-400 stroke-amber-600 group-hover:fill-amber-300 group-focus-visible:fill-amber-300 dark:stroke-amber-300'
                    : 'fill-violet-500 stroke-violet-700 group-hover:fill-violet-400 group-focus-visible:fill-violet-400 dark:stroke-violet-300'
              }
            />
            {state === 'due' && (
              <circle
                cx={x2 + 1}
                cy={y - 5}
                r="3.5"
                className="fill-amber-500 stroke-white dark:stroke-slate-950"
                strokeWidth="1.5"
              />
            )}
            <rect
              x={x1 - 6}
              y={y - 13}
              width={x2 - x1 + 12}
              height={26}
              rx="10"
              fill="none"
              strokeWidth="2"
              className="stroke-transparent group-focus-visible:stroke-violet-500"
            />
          </g>
        );
      })}
    </svg>
  );
}
