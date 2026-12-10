import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Merci chocolates: a closed, flat box, seen from above and a little from the front.
 * The picture on the lid shows five chocolate sticks, fanned out. Each stick is in a
 * wrapper of another color, and its chocolate end shows. The box is our own design: it
 * has no logo and no letters.
 * The anchor is the middle of the picture.
 */
export const MERCI: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '..oooooooooooooooooooooooooooo..',
    '..ouuuuuuuuuuuuuuuuuuuuuuuuuuo..',
    '..ouUUUUUUUUUUUUUUUUUUUUUUUUuo..',
    '..ouUUUUUUUUUUUUUUUUUUUUUUUUuo..',
    '..ouUUUUUUUbUUBBBbUUBUUUUUUUuo..',
    '..ouUUUUUBBbUUBBBbUUBBbUUUUUuo..',
    '..ouUbUUUBBbUUBBBbUUBBbUUUBUuo..',
    '..ouBBbUUBBBUUWmmSUUBBbUUBBBuo..',
    '..ouBBbUUyGGgUWmmSUNMMlUUBBbuo..',
    '..ouBBBrUUGGgUWmmSUNMMUUcBBbuo..',
    '..ouUqRrUUyGgUWmmSUNMlUUcCtUuo..',
    '..ouUqRRrUyGGUWmmSUMMlUcCCtUuo..',
    '..ouUUqRrUyGGgWmmSNMMlUcCtUUuo..',
    '..ouUUqRRrUGGgWmmSNMMUcCCtUUuo..',
    '..ouUUUqRrUyGgWmmSNMlUcCtUUUuo..',
    '..ouUUUqRRryGgWmmSNMlcCCtUUUuo..',
    '..ouUUUUqRryUUUUUUUUlcCtUUUUuo..',
    '..ouUUUUUUUUUUUUUUUUUUUUUUUUuo..',
    '..ouuuuuuuuuuuuuuuuuuuuuuuuuuo..',
    '..oUUUUUUUUUUUUUUUUUUUUUUUUUUo..',
    '..oUUUUUUUUUUUUUUUUUUUUUUUUUUo..',
    '..oooooooooooooooooooooooooooo..',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
