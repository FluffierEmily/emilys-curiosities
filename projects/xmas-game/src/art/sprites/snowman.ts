import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * An evil Christmas snowman: angry coal eyes, a long carrot nose, a jagged coal grin, a top
 * hat that sits crooked, a green scarf, and two twig arms that it shakes at her. The anchor
 * is the middle of its lower ball, 6 pixels above the ground.
 */
export const SNOWMAN: Sprite = {
  rows: [
    '.....ooooo.......',
    '....oKkKKKo......',
    '....oKKKKKo......',
    '....olPPPpo......',
    '...oKKKKKKKKKo...',
    '....ooWWWWWoo....',
    '....oWKWWWKwo....',
    '....oWWKWKWwo....',
    '....oWWWCCCCCo...',
    '.o..oWKWKWKwo....',
    'oo...oWKWKwo...o.',
    '.o.olPPPPPPPpo.oo',
    '..o.oWWWWWPpo..o.',
    '...oWWWWKWPpwoo..',
    '...oWWWWWWpwwo...',
    '...oWWWWKWWwwo...',
    '....oWWWWwwwo....',
    '.....ooooooo.....',
  ],
  palette: SPRITE_KEY,
  anchorX: 8,
  anchorY: 11,
};
