import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Kaiserschmarrn: a heap of torn pieces of pancake on a white plate with a blue line.
 * Each piece is golden on top and pale at its torn side. Powdered sugar lies on the heap,
 * with a few raisins, and a spoonful of plum compote lies beside it.
 * The anchor is the middle of the picture.
 */
export const KAISERSCHMARRN: Sprite = {
  rows: [
    '................................',
    '................................',
    '.............ooooo..............',
    '............oWWGWWo.............',
    '...........oWgWWgWGo............',
    '........o.oogWWWGWgo............',
    '......ooWoWGWGWyyyGooo..........',
    '.....oWWgWWGWyyyWyBWGWo.........',
    '.....ogGGGWGGggWgWGGWGWo........',
    '.....oygyyyygooGgWggGWGo........',
    '.....oyyyyyyGooyyyyyGWgo........',
    '....oogyyyWWWWWGyyyybyGo........',
    '...oWWWWWWWgGggGWyyyyBBo........',
    '..oWGgGWgWgGGWGgWgWWgWWo........',
    '..oGWGWWWyygyyyyGGgWWGGGo.......',
    '..oGyyyGGyyybbyyGGgGWgGGooo.....',
    '..ogyyyyBgyyyyyBByyyygyGoWWo....',
    '...ogggggoGggggoogyyygyBoWWWo...',
    '..oWogGGGgggGoGggGgggoBoWnnWWo..',
    '.oWWoGWgggggWgWGGGGGGooWWWnWWWo.',
    '.oWWoyyyGyyyGGWWgGWGGoWWWWWnWWo.',
    'oWWWogyybyyyByyyGyGyGoWoooonWwwo',
    'oWWWnogggggBogyyybbBBoouuuuoowwo',
    'oWWWnWooooooWogggggoouWuuUUUUowo',
    '.oWWWnWWWWWWWWoooooouuuUUUUuUUo.',
    '.oWWWnnWWWWWWWWWWWWWoUUUUuUUUoo.',
    '..oWWWWnnWWWWWWWWWWWWoouUUUooo..',
    '...oWWWWWnnnWWWWWWWWnnnoooowo...',
    '....owwwWWWWnnnnnnnnWWWWwwwo....',
    '.....oowwwwwWWWWWWWWwwwwwoo.....',
    '.......ooowwwwwwwwwwwwooo.......',
    '..........oooooooooooo..........',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
