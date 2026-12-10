import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Christmas PJs, laid out flat: the top with its long sleeves above the pants. Both
 * are red with white snowflakes, and the collar, the cuffs, and the waistband are white.
 * The anchor is the middle of the picture.
 */
export const PJS: Sprite = {
  rows: [
    '.........oooooooooooooo.........',
    '.......ooqqRWWWWWWWWRRroo.......',
    '.....ooqRRRRRWrrrrWRRRRRroo.....',
    '...ooqRRRRRRRRWWWWRRRRRRRRroo...',
    '..oqRRRRRRRRRRRRRRRRRRRRRRRRro..',
    '.oqWRWRRRRRRRRRRRRWRWRRRRRWRWro.',
    '.oqRWRRRRRRRRWRRRRRWRRRRRRRWRro.',
    'oqRWRWRRroqWRWRWRRWRWroRRRWRWRro',
    'oqRRRRroooqRWWWRRRRRRroooRRRRRro',
    'oqRWRro..oqWRWRWRRRRRro..oRRWRro',
    'oWWWWwo..oqRRWRRRRRWRro..oWWWwwo',
    '.ooooo...oqRRRRRRRRRRro...ooooo.',
    '.........orrrrrrrrrrrro.........',
    '.........oooooooooooooo.........',
    '................................',
    '.........oooooooooooooo.........',
    '.........oWWWWWWWWWWwwo.........',
    '.........oqRRRRRRRWRWro.........',
    '........oqRRWRRRRRRWRRro........',
    '........oqWRWRWRRRWRWRro........',
    '........oqRWWWRRRRRRRRro........',
    '.......oqRWRWRWooRRRRRWro.......',
    '.......oqRRRWro..oRRRRRro.......',
    '......oqRRRRro....oRRWRRro......',
    '......oqRRRWro....oWRWRWro......',
    '......oqWRWRro....oRWWWRro......',
    '......oqRWRRro....oWRWRWro......',
    '......oqWRWRro....oRRWRRro......',
    '......oqRRRRro....oRRRRRro......',
    '......oWWWWWwo....oWWWWwwo......',
    '.......oooooo......oooooo.......',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
