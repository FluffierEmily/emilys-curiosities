import { EFFECT_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The snowballs of the two items that change them. Each is round and has no direction,
// because a snowball flies any way. The anchor is the middle.

// The snowball of the air fryer, which sets on fire: a white core in a glow, with an
// orange rim and tiny flames. In frame A the flames stand straight, and in frame B they
// stand on the diagonals, so that the two frames flicker. 9 by 9 pixels.

export const BALL_FIRE_A: Sprite = {
  rows: [
    '.....E...',
    '..ECCCE..',
    '.ECyyyCE.',
    'ECyWWWyC.',
    '.CyWWWyC.',
    '.CyWWWyCE',
    '.ECyyyCE.',
    '..ECCCE..',
    '...E.....',
  ],
  palette: EFFECT_KEY,
  anchorX: 4,
  anchorY: 4,
};

export const BALL_FIRE_B: Sprite = {
  rows: [
    '...E.....',
    '..ECGCE..',
    '.EGyyyGE.',
    '.CyWWWyCE',
    '.GyWWWyG.',
    'ECyWWWyC.',
    '.EGyyyGE.',
    '..ECGCE..',
    '.....E...',
  ],
  palette: EFFECT_KEY,
  anchorX: 4,
  anchorY: 4,
};

// The snowball of the razor, which makes bleed: a white ball with a dark rim and an uneven
// red splash on it, from its upper left to its middle, with one drop apart. 7 by 7 pixels.

export const BALL_BLOOD: Sprite = {
  rows: [
    '..ooo..',
    '.oRWWo.',
    'oRRRWwo',
    'oWRRWRo',
    'oWWrwwo',
    '.owwwo.',
    '..ooo..',
  ],
  palette: EFFECT_KEY,
  anchorX: 3,
  anchorY: 3,
};
