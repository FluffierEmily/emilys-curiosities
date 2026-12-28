import { EFFECT_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The heart that a defeated enemy drops: at rest, and swollen at the top of its beat. The light
// comes from the upper left. The edge is dark red, so that the heart reads on snow and on asphalt.
// The anchor is the middle, so that the heart grows to all sides.

export const HEART_REST: Sprite = {
  rows: [
    '.rr...rr.',
    'rqqr.rRRr',
    'rqWqrRRRr',
    'rqqRRRRRr',
    '.rRRRRRr.',
    '..rRRRr..',
    '...rRr...',
    '....r....',
  ],
  palette: EFFECT_KEY,
  anchorX: 4,
  anchorY: 4,
};

export const HEART_BEAT: Sprite = {
  rows: [
    '.rrr...rrr.',
    'rqqqr.rqRRr',
    'rqWWqrRRRRr',
    'rqWqqRRRRRr',
    'rqqqRRRRRRr',
    '.rqRRRRRRr.',
    '..rRRRRRr..',
    '...rRRRr...',
    '....rRr....',
    '.....r.....',
  ],
  palette: EFFECT_KEY,
  anchorX: 5,
  anchorY: 5,
};
