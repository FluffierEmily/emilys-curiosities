import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The heated blanket: folded, in plum with a lining of cream fleece, and one corner is turned
 * back. A cord runs to a small controller with an orange light, and warm air rises from the top.
 * The anchor is the middle of the picture.
 */
export const HEATED_BLANKET: Sprite = {
  rows: [
    '................................',
    '.........y.....y.....y..........',
    '........y.....y.....y...........',
    '........G.....G.....G...........',
    '.........G.....G.....G..........',
    '.........C.....C.....C..........',
    '........C.....C.....C...........',
    '................................',
    '........oooooooooooooooo........',
    '......ouuuuuuomWmmwWmmmwo.......',
    '.....oUUuUuUUUowmmWmwmWmmo......',
    '....ouUuUUUuUuUomwmmmWwmmo......',
    '....oUuUUUUUuUUUommwWmmmwo......',
    '....ouUuUUUuUuUUUomWmwmWmooooo..',
    '....oUUUUUUUUUUUUUommmWwmoWWWWo.',
    '....ooooooooooooooooooooooWCGdo.',
    '...ouuuUUUUUUUUUUUUUUUUUUoWGCdo.',
    '...oUUUUWWWWWWWWWWWWWWWWWoWwwdo.',
    '...oUUUUmWmmWmmWmmWmmWmmWoWkkdo.',
    '...oUUUUmmwmmwmmwmmwmmwmmoWwwdo.',
    '...oUUUUUUUUUUUUUUUUUUUUUoWkkdo.',
    '....oUUUUUUUUUUUUUUUUUUUUoWdddo.',
    '...ouuoooooooooooooooooooooooo..',
    '..ouuuUUUUUUUUUUUUUUUUUUUo..k...',
    '..oUUUUWWWWWWWWWWWWWWWWWWo..k...',
    '..oUUUUmmWmmWmmWmmWmmWmmWokk....',
    '..oUUUUwmmwmmwmmwmmwmmwmmo......',
    '..oUUUUUUUUUUUUUUUUUUUUUUo......',
    '...oUUUUUUUUUUUUUUUUUUUUUo......',
    '.....oooooooooooooooooooo.......',
    '................................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
