import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The mocha: a red paper cup of a coffee shop at Christmas. A white lid, a brown sleeve
 * round the middle, white dots of snow on the red, and two wisps of steam, which have no
 * outline. The cup has no logo.
 * The anchor is the middle of the picture.
 */
export const MOCHA: Sprite = {
  rows: [
    '.............ww.................',
    '..............ww...ww...........',
    '..............ww..ww............',
    '.............ww...ww............',
    '............ww.....ww...........',
    '............ww......ww..........',
    '..........oooooooooooo..........',
    '.........oWWWWWWWWWWwwo.........',
    '.........oWWWWWWWWWWwwo.........',
    '.......ooowwwwwwwwwwwwooo.......',
    '......oWWWWWWWWWWWWWWWWwwo......',
    '......oWWWWWWWWWWWWWWWWwwo......',
    '......owwwwwwwwwwwwwwwwwwo......',
    '.......orrrrrrrrrrrrrrrro.......',
    '.......oRqqRRRRRRRRRRrrro.......',
    '.......oRqqRRWRRRWRRRrrro.......',
    '.......oRqqRRRRRRRRRRrrro.......',
    '........oRqWRRRWRRRWrrro........',
    '........oRqqRRRRRRRRrrro........',
    '.......oSSmSSSSSSSSSsssso.......',
    '.......oSSmSSSSSSSSSsssso.......',
    '.......oSSmSSSSSSSSSsssso.......',
    '........oSSmSSSSSSSsssso........',
    '........oSSmSSSSSSSsssso........',
    '........osssssssssssssso........',
    '.........orqqrrrrrrrrro.........',
    '.........oRqqRRRRRRrrro.........',
    '..........oRqWRRRWrrro..........',
    '..........oRqqRRRRrrro..........',
    '..........oRqqRWRRrrro..........',
    '..........oRqqRRRRrrro..........',
    '...........oooooooooo...........',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
