import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Dominican potato-carrot salad: a round blue bowl with a heap of creamy white salad.
 * The orange cubes are carrot, and the pale yellow cubes are potato. Each cube has its
 * shade at the lower right.
 * The anchor is the middle of the picture.
 */
export const SALAD: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '...........oooooooooo...........',
    '.........ooWWWCCWWWWWoo.........',
    '.......ooWWWWWCtWWyyWWwoo.......',
    '......oWWCCWWmmWWWyGWWCCwo......',
    '.....oWWWCtWyyWWWWWWWWCtWwo.....',
    '....oWWWWWWWyGWWCCWWmmWWWwwo....',
    '...oWWyyWWWWWWWWCtWWWWyyWWwwo...',
    '..ooWWyGWWCCWWWWWWmWWWyGWwwwoo..',
    '.oaaaWWWWWCtWWyyWWWCCWWWwwwXXXo.',
    '.oaaaaaawWWWWWyGWWWCtwwwXXXXXXo.',
    '.oaWWaaaaaaaaaaaaaaaaaaaXXXXXXo.',
    '..oZZZZZZZZZZZZZZZZZZZZZZZZZZo..',
    '..oXaaXXXXXXXXXXXXXXXXXXXZZZZo..',
    '...oXaaXXXXXXXXXXXXXXXXXZZZZo...',
    '...oXaaXXXXXXXXXXXXXXXXXZZZZo...',
    '....oXaaXXXXXXXXXXXXXXXZZZZo....',
    '.....oXXaXXXXXXXXXXXXXZZZZo.....',
    '......oXXXXXXXXXXXXXZZZZZo......',
    '.......ooXXXXXXXXZZZZZZoo.......',
    '.........ooZZZZZZZZZZoo.........',
    '..........oXXXXXXZZZZo..........',
    '..........oooooooooooo..........',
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
