import type { KeyboardEvent, ReactNode, Ref } from 'react';
import { formatAgo } from '../data/dates';
import { seriesName, type PartId, type SeriesId } from '../data/parts';
import type { SeriesStatus } from '../data/status';
import type { Entry } from '../data/store';
import { formatNumber, formatValue, toDisplay, unitLabel, type UnitSystem } from '../data/units';

export interface SeriesSummary {
  status: SeriesStatus;
  latest: Entry | undefined;
}

type Point = [number, number];

interface Segment {
  id: PartId;
  points: Point[];
  /** Where the value is written, roughly the middle of the shape. */
  label: Point;
}

const WIDTH = 300;
const HEIGHT = 654;

/** Corners written like an SVG polygon: "x,y x,y …". */
function corners(list: string): Point[] {
  return list.split(' ').map((pair) => pair.split(',').map(Number) as Point);
}

function shape(list: string, label: Point): Omit<Segment, 'id'> {
  return { points: corners(list), label };
}

/** The person's left is on your right, so left-side parts are mirror images of the right-side ones. */
function mirror(id: PartId, { points, label }: Omit<Segment, 'id'>): Segment {
  return { id, points: points.map(([x, y]): Point => [WIDTH - x, y]).reverse(), label: [WIDTH - label[0], label[1]] };
}

const UPPER_ARM = shape('62,157 96,157 84,246 50,246', [73, 202]);
const FOREARM = shape('50,250 84,250 72,336 44,336', [62, 294]);
const THIGH = shape('102,344 148,344 144,448 112,448', [127, 396]);
const CALF = shape('112,456 144,456 147,490 140,560 120,560 109,490', [128, 498]);

const SEGMENTS: Segment[] = [
  { id: 'neck', ...shape('136,82 164,82 168,108 132,108', [150, 95]) },
  {
    id: 'shoulders',
    ...shape('128,112 172,112 214,116 234,130 236,148 228,153 72,153 64,148 66,130 86,116', [150, 134]),
  },
  { id: 'chest', ...shape('100,157 200,157 194,226 106,226', [150, 192]) },
  { id: 'waist', ...shape('107,230 193,230 190,282 110,282', [150, 256]) },
  { id: 'hips', ...shape('110,286 190,286 204,322 198,340 102,340 96,322', [150, 314]) },
  { id: 'upperArmR', ...UPPER_ARM },
  mirror('upperArmL', UPPER_ARM),
  { id: 'forearmR', ...FOREARM },
  mirror('forearmL', FOREARM),
  { id: 'thighR', ...THIGH },
  mirror('thighL', THIGH),
  { id: 'calfR', ...CALF },
  mirror('calfL', CALF),
];

/** A closed path through the points with each corner rounded off. */
function roundedPath(points: Point[], radius = 9): string {
  const n = points.length;
  const toward = ([x, y]: Point, [tx, ty]: Point): Point => {
    const length = Math.hypot(tx - x, ty - y);
    const t = Math.min(radius / length, 0.5);
    return [x + (tx - x) * t, y + (ty - y) * t];
  };
  const parts = points.map((corner, i) => {
    const from = toward(corner, points[(i - 1 + n) % n]);
    const to = toward(corner, points[(i + 1) % n]);
    return `${i === 0 ? 'M' : 'L'}${from.join(' ')} Q${corner.join(' ')} ${to.join(' ')}`;
  });
  return `${parts.join(' ')} Z`;
}

/** A classic cast-iron weight under the feet: a ring handle on a trapezoid block. */
const WEIGHT_SHAPE = (
  <>
    <path d="M133 600 A17 16 0 0 1 167 600 L158 600 A8 8 0 0 0 142 600 Z" />
    <path d={roundedPath(corners('119,600 181,600 199,648 101,648'), 8)} />
  </>
);

const SHAPE_CLASS: Record<SeriesStatus, string> = {
  empty:
    'fill-slate-100 stroke-slate-400 group-hover:fill-violet-50 group-hover:stroke-violet-400 dark:fill-slate-800/60 dark:stroke-slate-600 dark:group-hover:fill-violet-500/15',
  fresh:
    'fill-violet-200 stroke-violet-500 group-hover:fill-violet-300 dark:fill-violet-500/30 dark:stroke-violet-400 dark:group-hover:fill-violet-500/45',
  due: 'fill-amber-100 stroke-amber-500 group-hover:fill-amber-200 dark:fill-amber-400/20 dark:stroke-amber-400 dark:group-hover:fill-amber-400/35',
};

const TEXT_CLASS: Record<SeriesStatus, string> = {
  empty: 'fill-slate-400 dark:fill-slate-500',
  fresh: 'fill-violet-950 dark:fill-violet-50',
  due: 'fill-amber-950 dark:fill-amber-50',
};

interface Props {
  summary: Record<SeriesId, SeriesSummary>;
  units: UnitSystem;
  onSelect: (id: SeriesId) => void;
  /** Shown in the top-right corner of the figure. */
  corner?: ReactNode;
  /** Floats to the right of the figure without moving it, such as the popover on wide screens. */
  aside?: ReactNode;
  /** The box the figure is drawn in, for lining things up with its parts. */
  wrapperRef?: Ref<HTMLDivElement>;
}

/** A front-view figure where every measurable part is its own button showing its latest value. Body weight is the weight block under the feet. */
export function BodyFigure({ summary, units, onSelect, corner, aside, wrapperRef }: Props) {
  const describe = (id: SeriesId) => {
    const { status, latest } = summary[id];
    if (!latest) return `${seriesName(id)}: not measured yet`;
    const value = formatValue(latest.value, id === 'weight' ? 'mass' : 'length', units);
    return `${seriesName(id)}: ${value}, measured ${formatAgo(latest.date)}${status === 'due' ? ', due again' : ''}`;
  };

  const lengthText = (id: PartId) => {
    const latest = summary[id].latest;
    return latest ? formatNumber(toDisplay(latest.value, 'length', units)) : '?';
  };

  const weight = summary.weight;

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto"
      style={{ width: `min(100%, 330px, max(240px, (100dvh - 12rem) * ${WIDTH / HEIGHT}))` }}
    >
      {corner && <div className="absolute top-0 right-0">{corner}</div>}
      {aside && (
        // As wide as the gap between the figure and the window edge allows, up to 26rem.
        <div
          className="absolute top-0 left-full z-20 ml-5 text-left"
          style={{ width: 'min(26rem, calc(50vw - 50% - 3rem))' }}
        >
          {aside}
        </div>
      )}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block h-auto w-full"
        role="group"
        aria-label="Body figure. Choose a body part, or the weight under the feet for body weight."
      >
        <g className="fill-slate-300/70 dark:fill-slate-700/70" aria-hidden="true">
          <ellipse cx="150" cy="44" rx="28" ry="34" />
          <ellipse cx="57" cy="350" rx="11" ry="13" />
          <ellipse cx="243" cy="350" rx="11" ry="13" />
          <ellipse cx="127" cy="570" rx="18" ry="8" />
          <ellipse cx="173" cy="570" rx="18" ry="8" />
        </g>
        <g className="fill-slate-400 text-[12px] font-medium dark:fill-slate-500" aria-hidden="true">
          <text x="22" y="400" textAnchor="middle">
            R
          </text>
          <text x="278" y="400" textAnchor="middle">
            L
          </text>
        </g>

        {SEGMENTS.map(({ id, points, label }) => (
          <Target
            key={id}
            id={id}
            status={summary[id].status}
            label={describe(id)}
            onSelect={onSelect}
            shape={<path d={roundedPath(points)} />}
          >
            <text x={label[0]} y={label[1]} dy="0.35em" textAnchor="middle" className="text-[12px] font-semibold">
              {lengthText(id)}
            </text>
          </Target>
        ))}

        <Target id="weight" status={weight.status} label={describe('weight')} onSelect={onSelect} shape={WEIGHT_SHAPE}>
          <text x="150" y="625" dy="0.35em" textAnchor="middle" className="text-[13px] font-semibold">
            {weight.latest ? formatValue(weight.latest.value, 'mass', units) : `? ${unitLabel('mass', units)}`}
          </text>
        </Target>
      </svg>
    </div>
  );
}

interface TargetProps {
  id: SeriesId;
  status: SeriesStatus;
  label: string;
  shape: ReactNode;
  children: ReactNode;
  onSelect: (id: SeriesId) => void;
}

function Target({ id, status, label, shape, children, onSelect }: TargetProps) {
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(id);
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      data-part={id}
      data-status={status}
      onClick={() => onSelect(id)}
      onKeyDown={onKey}
      className="group cursor-pointer outline-none"
    >
      <title>{label}</title>
      <g strokeWidth="1.5" className={`transition-colors ${SHAPE_CLASS[status]}`}>
        {shape}
      </g>
      <g className={TEXT_CLASS[status]} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {children}
      </g>
      {/* Focus ring: the same shape, outlined only while focused from the keyboard. */}
      <g
        fill="none"
        strokeWidth="3"
        className="stroke-transparent group-focus-visible:stroke-violet-600 dark:group-focus-visible:stroke-violet-300"
        aria-hidden="true"
      >
        {shape}
      </g>
    </g>
  );
}
