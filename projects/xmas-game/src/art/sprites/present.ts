import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The chest: a Christmas present. A red box in dotted wrapping paper under a wider lid, a
 * gold ribbon down the front and across the box, and a gold bow with two loops on top. The
 * anchor is the middle of the present, 5 pixels above the ground.
 */
export const PRESENT: Sprite = {
  rows: [
    '..ooo.....ooo..',
    '.oyGGo...oGGgo.',
    '.oGgGGoooGGgGo.',
    '..oGGGgygGGGo..',
    'ooooooyGgoooooo',
    'oqRRRRyGgRRRRro',
    'oRRqRRyGgRRqRro',
    '.orrrrgggrrrro.',
    '.oRRRRyGgRqRro.',
    '.oRqRRyGgRRRro.',
    '.oyGGGGGGGGGgo.',
    '.oRRRqyGgRRRro.',
    '.oRRRRyGgRqrro.',
    '.ooooooooooooo.',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 8,
};
