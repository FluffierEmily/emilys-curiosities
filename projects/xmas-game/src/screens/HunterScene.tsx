import type { ReactNode } from 'react';
import { SPRITES } from '../art/sprites';
import { PLAYER_DETAIL, PLAYER_TURNS } from '../art/sprites/player';
import type { Sprite } from '../art/sprite';
import type { HunterKind } from '../game/types';
import { SpritePixels } from './ItemPicture';

// One small picture for each hunter: what it does in red dashes, and what beats it in blue.

type Point = readonly [x: number, y: number];

/** The size of a picture, in pixels of the sprites. */
const WIDTH = 120;
const HEIGHT = 64;
const RED = '#d0262b';
const BLUE = '#2563a8';
const DARK = '#2b3440';
const RIGHT = 0;
const DOWN = 1;
const LEFT = 2;
const UP = 3;

/** A sprite with its middle at (x, y). `flip` turns it to the left. */
function Pic({ sprite, x, y, flip = false, faded = false }: { sprite: Sprite; x: number; y: number; flip?: boolean; faded?: boolean }) {
  const left = Math.round(x - sprite.rows[0]!.length / 2);
  const top = Math.round(y - sprite.rows.length / 2);
  return (
    <g transform={flip ? `translate(${2 * x - left} ${top}) scale(-1 1)` : `translate(${left} ${top})`} opacity={faded ? 0.35 : 1} shapeRendering="crispEdges">
      <SpritePixels sprite={sprite} />
    </g>
  );
}

const foe = (name: string, x: number, y: number, flip = false, faded = false) => (
  <Pic key={`${name}${x},${y}`} sprite={SPRITES[name]!} x={x} y={y} flip={flip} faded={faded} />
);
const her = (x: number, y: number, turn = DOWN, faded = false) => (
  <g key={`her${x},${y}`} transform={`translate(${x} ${y + 3}) scale(${1 / PLAYER_DETAIL}) translate(${-PLAYER_TURNS[turn]!.anchorX} ${-PLAYER_TURNS[turn]!.anchorY})`} opacity={faded ? 0.35 : 1} shapeRendering="crispEdges">
    <SpritePixels sprite={PLAYER_TURNS[turn]!} />
  </g>
);

/** Points on a part of a circle, from one angle to another, in degrees. 0 is right, and 90 is down. */
function arc(x: number, y: number, r: number, from: number, to: number): Point[] {
  return Array.from({ length: 13 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
}

/** A line through the points with a head at its end. */
function arrow(points: readonly Point[], color: string, dash?: string) {
  const [x, y] = points.at(-1)!;
  const [fromX, fromY] = points.at(-2)!;
  const turn = (Math.atan2(y - fromY, x - fromX) * 180) / Math.PI;
  return (
    <g key={`${color}${points.join()}`} stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={points.join(' ')} strokeDasharray={dash} />
      <path d="M-4 -4L0 0L-4 4" transform={`translate(${x} ${y}) rotate(${turn})`} />
    </g>
  );
}
const attack = (...points: Point[]) => arrow(points, RED, '3 4');
const go = (...points: Point[]) => arrow(points, BLUE);

/** Where a strike lands. */
const ring = (x: number, y: number, r: number) => (
  <circle key={`ring${x},${y},${r}`} cx={x} cy={y} r={r} fill={RED} fillOpacity="0.14" stroke={RED} strokeWidth="1.5" />
);

/** Her snowballs on their way from one point to another. */
const balls = (x0: number, y0: number, x1: number, y1: number) =>
  [0, 1, 2].map((i) => (
    <circle key={`ball${x0},${y0},${i}`} cx={x0 + ((x1 - x0) * i) / 2} cy={y0 + ((y1 - y0) * i) / 2} r="2.5" fill="#fff" stroke={DARK} />
  ));

/** The attack or the ball stops here. */
const stopped = (x: number, y: number) => (
  <path key={`stop${x},${y}`} d={`M${x - 3} ${y - 3}l6 6m0 -6l-6 6`} stroke={DARK} strokeWidth="2" strokeLinecap="round" />
);

/** The line between two halves: first this, then that. */
const half = <path key="half" d="M60 8V56" stroke={DARK} strokeOpacity="0.25" />;

/** Time goes by between the halves. */
const clock = (x: number, y: number) => (
  <g key="clock" stroke={DARK} strokeWidth="1.5" strokeLinecap="round" fill="none">
    <circle cx={x} cy={y} r="7" fill="#fff" />
    <path d={`M${x} ${y - 4}v4h3`} />
  </g>
);

/** Her curled up into a ball, as the game draws her. */
const curled = (x: number, y: number) => (
  <g key="curled" transform={`translate(${x} ${y}) scale(1.4)`}>
    <circle r="5" fill="#fff" stroke={DARK} />
    <path d="M-3 -5h6v3h-6z" fill="#16110e" />
    <path d="M-4 -1h8v2h-8zM-6 0h2v1h-2z" fill={RED} />
  </g>
);

/** A run in a straight line, which a step to the side dodges. */
const stepAside = (name: string, front: number) => [
  foe(name, 20, 42),
  attack([front, 42], [114, 42]),
  her(78, 43, DOWN, true),
  go([78, 32], [78, 24]),
  her(78, 12),
];

const SCENES: Record<HunterKind, ReactNode> = {
  tinselSnake: [her(28, 34, RIGHT, true), foe('tinselWrapA', 28, 36), go([46, 34], [80, 34]), her(98, 34, RIGHT)],
  yuleCat: [foe('yuleCatPounce', 26, 22), attack([46, 14], [62, 12], [76, 18], [86, 30]), curled(92, 44)],
  krampus: [foe('krampusChain', 20, 32), attack([40, 32], [54, 32]), foe('tree', 70, 32), her(100, 34, LEFT)],
  rollingWreath: stepAside('rollingWreathAct', 36),
  nutcracker: [
    foe('nutcrackerA', 14, 32), go([24, 54], [52, 54]), her(42, 34, RIGHT), half, clock(60, 14),
    her(74, 34, RIGHT), balls(86, 34, 98, 34), foe('nutcrackerRest', 109, 32, true),
  ],
  oldFir: [
    foe('oldFirA', 16, 32), attack([24, 57], [48, 57]), her(47, 34, RIGHT), half,
    foe('oldFirAct', 77, 32), go([98, 57], [80, 57]), her(108, 34, LEFT),
  ],
  icePike: [
    her(26, 44, RIGHT, true), ring(88, 44, 14), foe('icePikeAct', 88, 44), attack([40, 44], [66, 44]),
    go([26, 32], [26, 24]), her(26, 12, UP),
  ],
  fluShot: [
    foe('fluShotAct', 20, 34), attack([42, 34], [54, 34]), attack([64, 34], [76, 34]), attack([86, 34], [98, 34]),
    go([59, 42], [59, 26]), go([81, 26], [81, 42]), go([106, 42], [106, 26]), her(106, 13),
  ],
  iceResurfacer: [
    foe('iceResurfacerA', 58, 32, true), balls(10, 32, 24, 32), stopped(32, 32), go(...arc(58, 34, 28, 200, 325)),
    balls(96, 34, 84, 34), her(108, 34, LEFT),
  ],
  finalNotice: [foe('finalNoticeAct', 24, 32), attack([42, 48], [84, 48]), balls(82, 32, 48, 32), her(100, 34, LEFT)],
  // Each circle lands on her way, so she has to turn, and not to run on.
  rubberStamp: [
    her(14, 46, RIGHT, true), ring(39, 48, 7), ring(60, 46, 11), ring(94, 38, 20), foe('rubberStampAct', 94, 32),
    go([18, 32], [23, 20], [36, 14]), her(50, 14, RIGHT),
  ],
  moravianStar: [
    foe('moravianStarAct', 34, 32),
    ...[-54, -18, 18, 54, 126, 162, 198, 234].map((a) => attack(polar(34, 32, 20, a), polar(34, 32, Math.abs(a) === 18 ? 66 : 30, a))),
    her(84, 34, LEFT),
  ],
  gullThief: [her(22, 40, RIGHT), balls(38, 36, 70, 24), foe('gullThiefB', 90, 18, true), go([86, 33], [79, 43], [66, 50], [42, 52])],
  captainKidd: [
    foe('captainKiddAct', 16, 32), ring(50, 47, 10), ring(74, 17, 10), ring(98, 47, 10),
    go([47, 19], [74, 46], [96, 24]), her(108, 14, RIGHT),
  ],
  lightKeeper: [
    <path key="beam" d="M46 28L118 12V44Z" fill="#ffd95e" fillOpacity="0.75" />,
    foe('lightKeeperAct', 38, 32), attack(...arc(38, 32, 46, 18, 34)), go(...arc(38, 32, 28, 95, 200)), her(56, 52, LEFT),
  ],
  jumperCables: [foe('jumperCablesAct', 24, 32), attack([44, 32], [56, 32]), her(68, 34, RIGHT, true), go([80, 34], [94, 34]), her(108, 34, RIGHT)],
  mechanic: [
    foe('mechanicAct', 16, 32), attack([34, 14], [94, 14], ...arc(94, 32, 18, -75, 75), [94, 50], [34, 50]),
    her(66, 32), go([50, 26], [50, 38]), go([82, 38], [82, 26]),
  ],
  lemon: stepAside('lemonAct', 46),
};

function polar(x: number, y: number, r: number, degrees: number): Point {
  return arc(x, y, r, degrees, degrees)[0]!;
}

/** How a hunter attacks and what beats it, without words. */
export function HunterScene({ kind }: { kind: HunterKind }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full rounded-md bg-[#e4ebf3]" data-testid="hunter-scene" aria-hidden="true">
      {SCENES[kind]}
    </svg>
  );
}
