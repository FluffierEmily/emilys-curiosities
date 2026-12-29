import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';
import { ANCHOR_X, ANCHOR_Y, Figure, GROUND, spot, type Joint, type Spot, type Tone, type View } from './player-rig.ts';

// Her, standing and running, in each of the four cardinal directions: straight black hair with
// a fringe, a white suit over a red shirt, black shoes, and the red scarf. The gold heart of her
// necklace shows only when she faces the viewer.
//
// She has two pixels to a world unit (`PLAYER_DETAIL`), as a boulder has. Her head is drawn by
// hand for each direction. Her body is posed from joints (`player-rig.ts`), so that her limbs keep
// their length from frame to frame.
//
// The tail of the scarf trails behind her: opposite to the way that she faces. When she faces
// the viewer, only its end shows beside her. When she faces away, it hangs over her back.
//
// Every drawing has the same size and the same anchor, so that she turns in place without a jump.

/** Pixels of her drawings to a world unit, each way. */
export const PLAYER_DETAIL = 2;

/** World units that she covers in each frame of her run. In profile, a foot on the ground moves back by as much, so it does not slide. */
export const RUN_FRAME_UNITS = 3.5;

/** The same way in her pixels. */
const WAY = RUN_FRAME_UNITS * PLAYER_DETAIL;
const RUN_FRAMES = 8;
const VIEWS: readonly View[] = [0, 1, 2, 3];

const SUIT: Tone = ['W', 'w'];
/** The limbs on the far side of her in profile. */
const SUIT_FAR: Tone = ['w', 'v'];
const SHOE: Tone = ['K', 'K'];
const SKIN: Tone = ['S', 's'];
const SCARF: Tone = ['R', 'r'];

// The heads, without their dark edge. The scarf covers the last rows.

const HEAD_RIGHT = [
  '......KKKKKKKK......',
  '....KKKKKKKKKKKK....',
  '...KKkkkkKKKKKKKK...',
  '..KKkkKKKKKKKKKKKK..',
  '.KKkkKKKKKKKKKKKKKK.',
  '.KKkKKKKKKKKKKKKKKK.',
  '.KkkKKKKKKKKKKKKKKK.',
  '.KkKKKKKKKKKKKKKKKK.',
  '.KkKKKKKKKoKKSKKSK..',
  '.KkKKKKKKoKKSSSSSS..',
  '.KKKKKKKKoKKSSSKSS..',
  '.KKKKKKKKoKKSSSKSSS.',
  '.KKKKKKKKoKKsSSSSS..',
  '.KKKKKKKKoKKsSSSSs..',
  '.KKKKKKKKKKKKssss...',
  '.KKKKKKKKKKKK.......',
  '..KKKKKKKKKK........',
];

const HEAD_LEFT = [
  '......KKKKKKKK......',
  '....KKKKKKKKKKKK....',
  '...KKkkkkKKKKKKKK...',
  '..KKkkKKKKKKKKKKKK..',
  '.KKkkKKKKKKKKKKKKKK.',
  '.KKkKKKKKKKKKKKKKKK.',
  '.KkkKKKKKKKKKKKKKKK.',
  '.KKKKKKKKKKKKKKKKKK.',
  '.KSKKSKKKoKKKKKKKKK.',
  '..SSSSSSKKoKKKKKKKK.',
  '..SSKSSSKKoKKKKKKKK.',
  '.SSSKSSSKKoKKKKKKKK.',
  '..SSSSSsKKoKKKKKKKK.',
  '..SSSSSsKKoKKKKKKKK.',
  '...sssKKKKKKKKKKKKK.',
  '.......KKKKKKKKKKKK.',
  '........KKKKKKKKKK..',
];

const HEAD_DOWN = [
  '......KKKKKKKK......',
  '....KKKKKKKKKKKK....',
  '...KKkkkkKKKKKKKK...',
  '..KKkkKKKKKKKKKKKK..',
  '.KKkkKKKKKKKKKKKKKK.',
  '.KKkKKKKKKKKKKKKKKK.',
  '.KkkKKKKKKKKKKKKKKK.',
  '.KkKKKKKKKKKKKKKKKK.',
  '.KkKKSKKSSKKSSKSKKK.',
  '.KkKSSSSSSSSSSSsKKK.',
  '.KKKSSKKSSSSKKSsKKK.',
  '.KKKSSKKSSSSKKSsKKK.',
  '.KKKSSSSSSSSSSSsKKK.',
  '.KKKsSSSSssSSSssKKK.',
  '.KKKKsSSSSSSSssKKKK.',
  '.KKKK..ssssss..KKKK.',
  '..KKK..........KKK..',
];

const HEAD_UP = [
  '......KKKKKKKK......',
  '....KKKKKKKKKKKK....',
  '...KKkkkkKoKKKKKK...',
  '..KKkkKKKKoKKKKKKK..',
  '.KKkkKKKKKoKKKKKKKK.',
  '.KKkKKKKKKoKKKKKKKK.',
  '.KkkKKKKKKoKKKKKKKK.',
  '.KkKKKKKKKoKKKKKKKK.',
  '.KkKKKKKKKoKKKKKKKK.',
  '.KkKKKKKKKKKKKKKKKK.',
  '.KKKKKkKKKKKKKKKKKK.',
  '.KKKKKkKKKKKKKoKKKK.',
  '.KKKKKkKKKKKKKoKKKK.',
  '.KKKKKKKKKKKKKoKKKK.',
  '.KKKKKKKKKKKKKoKKKK.',
  '.KKKKKKKKKKKKKKKKKK.',
  '..KKKKKKKKKKKKKKKK..',
  '...KKKK.KKKKKK.KK...',
];

const HEADS = [HEAD_RIGHT, HEAD_DOWN, HEAD_LEFT, HEAD_UP];

/** Where one leg is in one frame. The toe is counted from the ankle. */
interface Leg {
  ankle: readonly [ahead: number, up: number];
  toe: readonly [ahead: number, up: number];
}

interface Pose {
  /** Her left leg and arm, and then her right ones. */
  legs: readonly [Leg, Leg];
  /** How far each arm swings ahead, from -1 to 1, or null for an arm that hangs. */
  arms: readonly [number | null, number | null];
  /** The height of her hips, and how far her shoulders are ahead of them. */
  hips: number;
  lean: number;
  /** How far she sinks, for her shoulders and her head. */
  sink: number;
  /** The part of the run that is over, from 0 to 1, for what flies behind her. -1 when she stands. */
  phase: number;
}

const FLAT = [3, -0.3] as const;
const STAND: Pose = {
  legs: [
    { ankle: [-0.5, 1.7], toe: FLAT },
    { ankle: [-0.5, 1.7], toe: FLAT },
  ],
  arms: [null, null],
  hips: 10,
  lean: 0,
  sink: 0,
  phase: -1,
};

/**
 * One leg through the run. It lands ahead of her, carries her while it moves back by the way that
 * she covers in a frame, pushes off, folds up behind her, and swings to the front with its knee high.
 */
const LEG_RUN: readonly Leg[] = [
  { ankle: [WAY, 1.8], toe: [2.9, 0.8] },
  { ankle: [0, 1.7], toe: FLAT },
  { ankle: [-WAY, 2.6], toe: [2.7, -1.2] },
  { ankle: [-10, 6], toe: [1, -2.8] },
  { ankle: [-8, 9], toe: [-1.2, -2.7] },
  { ankle: [-2, 7.5], toe: [1.4, -2.6] },
  { ankle: [5, 6], toe: [2.8, -0.8] },
  { ankle: [8.5, 3.8], toe: [2.8, 0.9] },
];
/** Through one step: she lands, sinks over the leg that carries her, pushes off, and flies. */
const HIPS = [9.6, 8.8, 9.8, 10.8];
const SINK = [2, 3, 2, 1];

function runPose(frame: number): Pose {
  const step = frame % HIPS.length;
  // Each arm swings against the leg of its side.
  const swing = -Math.cos((2 * Math.PI * (frame + 0.4)) / RUN_FRAMES);
  return {
    legs: [LEG_RUN[frame]!, LEG_RUN[(frame + RUN_FRAMES / 2) % RUN_FRAMES]!],
    arms: [swing, -swing],
    hips: HIPS[step]!,
    lean: 2,
    sink: SINK[step]!,
    phase: frame / RUN_FRAMES,
  };
}

const THIGH = 5.6;
const SHIN = 5.6;
/** The part of the shin that the shoe covers. */
const CUFF = 0.3;
/** The height of her shoulders when she stands, and half the way between them, and between her hips. */
const SHOULDERS = 17.5;
const SHOULDER_SIDE = 5;
const HIP_SIDE = 3;
const ARM = 4.2;
/** The row of her neck when she stands. */
const NECK = 17;

/** The knee between a hip and an ankle: it always bends to the front. */
function kneeOf(hip: Joint, ankle: Joint): Joint {
  const ahead = ankle[0] - hip[0];
  const up = ankle[2] - hip[2];
  const far = Math.hypot(ahead, up) || 1;
  const along = Math.min(far, THIGH + SHIN) / 2;
  const out = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
  return [hip[0] + ahead / 2 - (up / far) * out, (hip[1] + ankle[1]) / 2, hip[2] + up / 2 + (ahead / far) * out];
}

function drawLeg(f: Figure, view: View, pose: Pose, left: boolean): void {
  const side = left ? 1 : -1;
  const { ankle, toe } = pose.legs[left ? 0 : 1];
  const profile = view === 0 || view === 2;
  const far = profile && left === (view === 0);
  const wide = profile ? 0 : HIP_SIDE;
  const hip: Joint = [0, side * wide, pose.hips];
  const foot: Joint = [ankle[0], side * wide, ankle[1]];
  const tip: Joint = [ankle[0] + toe[0], side * wide, ankle[1] + toe[1]];
  const heel: Joint = [ankle[0] - 0.6, side * wide, ankle[1]];
  // She stands with straight legs.
  const knee: Joint = pose.phase < 0 ? [(hip[0] + foot[0]) / 2, foot[1], (hip[2] + foot[2]) / 2] : kneeOf(hip, foot);
  // The trousers end above the shoe, so that none of their white shows under it.
  const cuff: Joint = [foot[0] + (knee[0] - foot[0]) * CUFF, foot[1], foot[2] + (knee[2] - foot[2]) * CUFF];
  // Seen from the front or the back, the shoe has a blunt tip, which two narrow limbs side by side give it.
  const shoe = () => {
    for (const off of profile ? [0] : [-0.7, 0.7]) {
      const [from, to] = [spot(view, heel), spot(view, tip)];
      f.limb([[from[0] + off, from[1]], [to[0] + off, to[1]]], profile ? [1.8, 1.7] : [1.5, 1.4], SHOE);
    }
  };
  // Seen from the front, a foot that folds up behind her is behind her shin.
  const hidden = view === 1 && foot[0] < knee[0] - 3;
  if (hidden) shoe();
  f.limb([hip, knee, cuff].map((j) => spot(view, j)), [2.8, 2.4, 1.7], far ? SUIT_FAR : SUIT, 0.8, true);
  if (!hidden) shoe();
}

function drawArm(f: Figure, view: View, pose: Pose, left: boolean): void {
  const side = left ? 1 : -1;
  const swing = pose.arms[left ? 0 : 1];
  const profile = view === 0 || view === 2;
  const far = profile && left === (view === 0);
  const wide = profile ? 0 : SHOULDER_SIDE;
  const shoulder: Joint = [pose.lean, side * wide, SHOULDERS - pose.sink];
  // The angles of the two halves of the arm: 0 hangs down, and a quarter turn points ahead.
  const upper = swing === null ? 0 : swing * 0.95 - 0.1;
  const lower = swing === null ? 0.15 : upper + 1.35 + swing * 0.25;
  const out = profile ? 0 : swing === null ? 0.5 : 1.2;
  const elbow: Joint = [shoulder[0] + Math.sin(upper) * ARM, side * (wide + out), shoulder[2] - Math.cos(upper) * ARM];
  const inward = profile || swing === null ? 0 : Math.max(0, swing) * 2.4;
  const wrist: Joint = [elbow[0] + Math.sin(lower) * ARM, side * (wide + out - inward), elbow[2] - Math.cos(lower) * ARM];
  const hand: Joint = [wrist[0] + Math.sin(lower) * 1, wrist[1], wrist[2] - Math.cos(lower) * 1];
  f.limb([spot(view, wrist), spot(view, hand)], [1.4, 1.4], SKIN, 0.6);
  f.limb([spot(view, shoulder), spot(view, elbow), spot(view, wrist)], [2.2, 1.9, 1.6], far ? SUIT_FAR : SUIT, 0.6, true);
}

function drawTorso(f: Figure, view: View, pose: Pose): void {
  const profile = view === 0 || view === 2;
  const wide = profile ? 0.6 : 2.4;
  const top = SHOULDERS - pose.sink - 0.5;
  for (const side of [1, -1]) {
    f.limb([spot(view, [pose.lean, side * wide, top]), spot(view, [0, side * wide, pose.hips])], [3.4, 3], SUIT, profile ? 1.2 : 6);
  }
}

/** The tail of the scarf from the back of her neck: a wave runs down it once in each run of 8 frames. */
function drawTail(f: Figure, view: View, pose: Pose): void {
  const runs = pose.phase >= 0;
  const wave = (t: number, high: number) => (runs ? Math.sin(2 * Math.PI * (pose.phase - t * 0.9)) * high * t : 0);
  const neck = NECK + pose.sink;
  const spots: Spot[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    if (view === 3) spots.push([wave(t, 3.5) + 0.5, neck + 1 + t * (runs ? 9 : 10)]);
    else if (view === 1) spots.push([-5 - t * (runs ? 12 : 8), neck + 1 - t * (runs ? 5 : 1) + wave(t, 3)]);
    else {
      const back = view === 0 ? -1 : 1;
      const from = pose.lean * -back;
      spots.push([from + back * (3 + t * (runs ? 16 : 13)), neck + 0.5 + (runs ? wave(t, 3.5) : t * t * 4)]);
    }
  }
  f.limb(spots, spots.map((_, i) => 1.9 + i * 0.08), SCARF, 0.4);
}
function drawNeck(f: Figure, view: View, pose: Pose): void {
  const y = NECK + pose.sink;
  const x = view === 0 ? pose.lean : view === 2 ? -pose.lean : 0;
  if (view === 1) {
    f.stamp(['.RRRRRRr', '.RGRRGr.', '.RGGGGr.', '..RGGr..', '...rr...'], -4, y + 1);
    f.stamp(['.qqRRRRRRRRr.', 'qqRRRRRRRRRRr', '.RRRRRRRRRrr.'], -6, y - 1);
  } else if (view === 0) f.stamp(['.qqRRRRRr', 'qqRRRRRRr', 'RRRRRRRrr', '.rrrrrrr.'], x - 3, y - 1);
  else if (view === 2) f.stamp(['qqRRRRRr.', 'qqRRRRRRr', 'qRRRRRRrr', '.rrrrrrr.'], x - 6, y - 1);
}

function draw(view: View, pose: Pose): Sprite {
  const f = new Figure();
  const headX = -10 + (view === 0 ? pose.lean : view === 2 ? -pose.lean : 0);
  // The ends of her hair lag behind her head: back when she runs, and up and down with each step.
  const back = pose.phase < 0 ? 0 : view === 0 ? -1 : view === 2 ? 1 : 0;
  const side = pose.phase < 0 || back !== 0 ? 0 : Math.round(Math.sin(2 * Math.PI * pose.phase));
  const sway = (row: number) => (row < 13 ? 0 : side + back * (row < 15 ? 1 : 2));
  const head = () => f.stamp(HEADS[view]!, headX, 1 + pose.sink, sway);
  if (view === 0 || view === 2) {
    const farLeft = view === 0;
    drawArm(f, view, pose, farLeft);
    drawLeg(f, view, pose, farLeft);
    drawTorso(f, view, pose);
    drawLeg(f, view, pose, !farLeft);
    drawArm(f, view, pose, !farLeft);
    drawTail(f, view, pose);
    head();
    drawNeck(f, view, pose);
  } else {
    const towards = view === 1 ? 1 : -1;
    // What is farther from the viewer comes first.
    const legs = [true, false].sort((a, b) => towards * (pose.legs[a ? 0 : 1].ankle[0] - pose.legs[b ? 0 : 1].ankle[0]));
    const behind = (left: boolean) => (pose.arms[left ? 0 : 1] ?? 0) * towards < 0;
    if (view === 1) drawTail(f, view, pose);
    for (const left of [true, false]) if (behind(left)) drawArm(f, view, pose, left);
    for (const left of legs) drawLeg(f, view, pose, left);
    drawTorso(f, view, pose);
    if (view === 3) drawTail(f, view, pose);
    for (const left of [true, false]) if (!behind(left)) drawArm(f, view, pose, left);
    head();
    drawNeck(f, view, pose);
  }
  return { rows: f.rows(), palette: SPRITE_KEY, anchorX: ANCHOR_X, anchorY: ANCHOR_Y };
}

/** Her four turns, clockwise on the screen: 0 right, 1 down (she faces the viewer), 2 left, and 3 up (the viewer sees her back). */
export const PLAYER_TURNS: Sprite[] = VIEWS.map((view) => draw(view, STAND));

/** Her, facing the viewer, with one pixel to a world unit: she shows the size of things in the pictures of the render scripts. */
export const PLAYER_COARSE: Sprite = {
  rows: PLAYER_TURNS[1]!.rows
    .slice(0, GROUND + 1)
    .filter((_, y) => y % PLAYER_DETAIL === 0)
    .map((row) => [...row].filter((_, x) => x % PLAYER_DETAIL === 0).join('')),
  palette: SPRITE_KEY,
  anchorX: ANCHOR_X / PLAYER_DETAIL,
  anchorY: ANCHOR_Y / PLAYER_DETAIL,
};

/** The eight frames of her run for each entry of `PLAYER_TURNS`: two steps, the first one on her left leg. */
export const PLAYER_RUNS: Sprite[][] = VIEWS.map((view) => Array.from({ length: RUN_FRAMES }, (_, i) => draw(view, runPose(i))));
