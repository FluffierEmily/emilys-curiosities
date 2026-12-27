import { EFFECT_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The blood of an enemy that bleeds. Cartoon blood: a few round drops, and flat spots.

// The drops: three frames of one loop, A to C and then A again. A frame lies with its anchor
// on the centre of the enemy, and its drops fall beside the body and under it, not over its
// middle: one at the left, one at the right, and one under the feet. Each drop is a
// teardrop that forms, falls 4 pixels from frame to frame, and gets longer as it falls. It
// has an edge of `bloodDark` and one bright pixel, so that it also reads on red clothes.
// Each frame is 15 by 17 pixels, and the anchor is the centre of the enemy: the middle
// column, and 6 rows from the top.

function drip(rows: string[]): Sprite {
  return { rows, palette: EFFECT_KEY, anchorX: 7, anchorY: 6 };
}

export const DRIP_A = drip([
  '.x.............',
  'xRx............',
  'xRqx...........',
  '.xx............',
  '...............',
  '.............x.',
  '............xRx',
  '...........xRqx',
  '...........xRRx',
  '............xx.',
  '...............',
  '...............',
  '.......x.......',
  '......xRx......',
  '.....xRqx......',
  '.....xRRx......',
  '......xx.......',
]);

export const DRIP_B = drip([
  '...............',
  '...............',
  '...............',
  '...............',
  '.x.............',
  'xRx............',
  'xqRx...........',
  'xRRx...........',
  '.xx............',
  '.............x.',
  '.............x.',
  '............xRx',
  '...........xRqx',
  '...........xRRx',
  '............xx.',
  '...............',
  '...............',
]);

export const DRIP_C = drip([
  '...............',
  '.............x.',
  '............xRx',
  '...........xqRx',
  '............xx.',
  '...............',
  '...............',
  '...............',
  '.x.............',
  '.x.............',
  'xRx....x.......',
  'xqRx..xRx......',
  'xRRx.xqRx......',
  '.xx...xx.......',
  '...............',
  '...............',
  '...............',
]);

// The spots on the ground, which form a trail behind the enemy: flat, seen from above at an
// angle, with no outline. Dark red, with a brighter middle and one light pixel, which keeps
// a spot readable on dark asphalt. The anchor is the middle.

export const SPLAT_A: Sprite = {
  rows: ['.rrrr..', 'rrRqRrr', '..rrr..'],
  palette: EFFECT_KEY,
  anchorX: 3,
  anchorY: 1,
};

export const SPLAT_B: Sprite = {
  rows: ['.rr..', 'rRqRr', '.rr.r'],
  palette: EFFECT_KEY,
  anchorX: 2,
  anchorY: 1,
};

export const SPLAT_C: Sprite = {
  rows: ['r.....', '..rqR.', '.rrRrr'],
  palette: EFFECT_KEY,
  anchorX: 3,
  anchorY: 1,
};
