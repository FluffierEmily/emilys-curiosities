import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The matcha latte, iced: a tall, narrow glass of clear glass. Green matcha lies on white
 * milk and runs down into it. Ice cubes float at the top, and a red straw leans out of the
 * glass. The empty part of the glass above the drink is see-through.
 * The anchor is the middle of the picture.
 */
export const MATCHA: Sprite = {
  rows: [
    '................................',
    '...................oo...........',
    '..................oqRo..........',
    '..................oqRo..........',
    '.................oqRo...........',
    '.................oqRo...........',
    '................oqRo............',
    '..........ooooooqRoooo..........',
    '..........o.a..qR....o..........',
    '..........oWWa.qR....o..........',
    '..........oWaaRrNWWaNo..........',
    '..........oaaaRrMWaalo..........',
    '..........oMMMRrMaaalo..........',
    '..........oWaRrMMMMllo..........',
    '..........oaaRrMWWaMlo..........',
    '..........oaarrMWaallo..........',
    '..........oMMMMMaaallo..........',
    '..........oMMMMMMMMMlo..........',
    '..........oMNMMMNMMNlo..........',
    '...........oNNMNNMNlo...........',
    '...........oWNMNWNNwo...........',
    '...........oWWNWWWNwo...........',
    '...........oWWNWWWWwo...........',
    '...........oWWWWWWWwo...........',
    '...........oWWWWWWwwo...........',
    '...........oWWWWWWwwo...........',
    '...........oWWWWWWwwo...........',
    '...........oWWWWWWwwo...........',
    '...........oWWWWWwwwo...........',
    '...........oaWaaaaaao...........',
    '............oooooooo............',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
