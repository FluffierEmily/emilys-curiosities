import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The air fryer: a black kitchen machine in the shape of an egg, seen from the front and a
 * little from above. A dial and two small lights at the top. Its basket drawer is pulled
 * half out by its handle and is full of golden fries, and in the dark opening behind the
 * fries is the small orange glow of the heat.
 * The anchor is the middle of the picture.
 */
export const AIR_FRYER: Sprite = {
  rows: [
    '................................',
    '............oooooooo............',
    '..........ookkkkkooooo..........',
    '.........okkDDkkkoooooo.........',
    '........okDDDkkooooooooo........',
    '.......okDDkoodddoooooooo.......',
    '......okDDkoodWddDooyCooKo......',
    '......okDkkoodddKDooCtooKo......',
    '.....okDkkoooDddDDooooooKKo.....',
    '.....okkkoooooDDDoooNMooKKo.....',
    '.....okkooooooooooooMlooKKo.....',
    '.....okkooooooooooooooooKKo.....',
    '.....okkoKKKKKKKKKKKKKKoKKo.....',
    '.....okkKKKKKtCyyCtKKKKKKKo.....',
    '.....okkKKKKKyGttKyGKKKKKKo.....',
    '.....okkKyGKKyGKKyGKKyGKKKo.....',
    '.....okkKyGGgyGKyGKGgyGKKKo.....',
    '....odDyGGgyGcyGGgGcGgyGgDko....',
    '...odDGtGgyGcgGtyGgGctGgyGDko...',
    '...oddddddddddddddddDDDDDDkko...',
    '...okkoooooooooooooooooooKKKo...',
    '...okkoooooooooooooooooooKKKo...',
    '...okkoooooddddddddddooooKKKo...',
    '...okkooooodDDDDDDDDDooooKKKo...',
    '...okkoooooDDDDDDDDDkooooKKKo...',
    '...okkoooookkkkkkkkkkooooKKKo...',
    '...okkooooooKKKKKKKKKKoooKKKo...',
    '...okkoooooooooooooooooooKKKo...',
    '....okooooooooooooooooooKKKo....',
    '.....ooooooooooooooooooKKKo.....',
    '......oooooooooooooooooooo......',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
