import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The lint roller: on the diagonal, with a blue plastic handle at the lower left and a thick
 * white roll of sticky sheets at the upper right. The corner of the top sheet is peeled up,
 * and hairs of the two orange cats and some grey lint stick to the roll.
 * The anchor is the middle of the picture.
 */
export const LINT_ROLLER: Sprite = {
  rows: [
    '....................ooo.........',
    '...................omWWo........',
    '...................omWwWoo......',
    '....................oWwWWWo.....',
    '...................oWWwWCWWo....',
    '..................oWWWwWWCWWo...',
    '.................oWCWWwWWWtWwo..',
    '................oWCWWWwWWWWwwo..',
    '...............oWWWWWwWWCWwkwwo.',
    '..............oWCWWWWwWWCwwwwwo.',
    '.............oWCWWWWWwWWwwtwwo..',
    '............oWdWWCCtWwWwwtwwo...',
    '...........oWWWWWWWWWwwwwwwo....',
    '...........owwWWWCWWWdwwwwo.....',
    '...........owsswWWCWdwwwwo......',
    '...........owsbswWWwdwwwo.......',
    '............owsbswwwdwwo........',
    '............odwsbswwwwo.........',
    '..........ooddDwsswwwo..........',
    '.........oaXdDoowwwwo...........',
    '........oaXXZo..oooo............',
    '......ooaXXZZo..................',
    '.....oaXXXZZo...................',
    '....oaXXXZZo....................',
    '...oaXXXXZo.....................',
    '..oaXXXXZZo.....................',
    '.oaXXoXZZo......................',
    '.oaXXXZZo.......................',
    '..oXXZZo........................',
    '...oZZo.........................',
    '....oo..........................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
