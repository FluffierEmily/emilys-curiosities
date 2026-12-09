import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The heart necklace that Emily gave her: a thin gold chain in a loop, and an open heart of
 * woven metal that hangs from it on a small ring. The heart is two strands with a hole in
 * the middle: a pale strand with a white shine for the left half, and a gold strand with
 * the dark gold on its far side for the right half. The pale strand lies over the gold one
 * at the dip, and the gold strand lies over the pale one at the point. The light is from
 * the upper left. The anchor is the middle of the picture.
 */
export const NECKLACE: Sprite = {
  rows: [
    '...........oooooooooo...........',
    '........oooyGyGyyGyGyooo........',
    '......ooGyGoooooooooogGgoo......',
    '.....oGyooo..........oooGgo.....',
    '....oyoo................ooGo....',
    '...oGo....................ogo...',
    '...oyo....................oGo...',
    '...oGo....................ogo...',
    '....oyo..................oGo....',
    '.....oGoo..............oogo.....',
    '......oyGoo..........ooGgo......',
    '.......oogyGoo....ooGgGoo.......',
    '.........oooGyGooGgGooo.........',
    '............oooGgooo............',
    '........oooooooyGooooooo........',
    '.......oWWWWyooGgooyyyGGo.......',
    '......oWyyyyyGooooGGGGGGgo......',
    '.....oWyoooooyyGoGGoooooGgo.....',
    '.....oWyo....oyyGoo....oGgo.....',
    '.....oyyo....ooyyGo....oGgo.....',
    '.....oyGo...oGgooo.....oGgo.....',
    '......oyyGo..oo......oGGgo......',
    '.......oWyGo........oGGgo.......',
    '........oyyGo......oyGgo........',
    '.........oyyGo....oGGgo.........',
    '..........oWyGo..oGGgo..........',
    '...........oyyGooyGgo...........',
    '............oyyoGGgo............',
    '.............ooGGgo.............',
    '.............oyGgoo.............',
    '............oGGgoyGo............',
    '.............oooooo.............',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
