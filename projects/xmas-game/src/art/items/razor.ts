import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The razor: a women's razor on the diagonal, with its head at the upper left. The handle is
 * a pastel pink curve with a teal grip. The wide head has a rounded teal soap strip round
 * the silver blades, and one glint on the blades. One tiny drop of blood hangs under the
 * end of the blades.
 * The anchor is the middle of the picture.
 */
export const RAZOR: Sprite = {
  rows: [
    '................................',
    '................................',
    '.............oo.................',
    '...........ooAioo...............',
    '..........oNNDAiio..............',
    '.........oNNDkWAio..............',
    '........oNNDkWDdAio.............',
    '.......oNNDkWDdkWio.............',
    '......oNNDkWDdkWio..............',
    '.....oNNDkWDdkWiio..............',
    '....oNNDkWDdkWiio...............',
    '...oNNDWWDdkWiio................',
    '...oNDkWWWkWiihho...............',
    '..oADkWDdWWiiHhho...............',
    '..oAAWDdkWiioHHhho..............',
    '...oAAdkWiiooHHHhho.............',
    '...oAAAWiio..ojHHhho............',
    '....ooAioo...ojjHHhho...........',
    '......oo......ojHHHhho..........',
    '....o.........ojjHAihho.........',
    '...oRo.........ojHAiihho........',
    '...oRo.........ojjAAiHhho.......',
    '....o...........ojjAAiHhho......',
    '.................ojjAAiihho.....',
    '..................ojjAAAihho....',
    '...................ojjHHHHhho...',
    '....................ojjjHHHhho..',
    '.....................oojHHHHhho.',
    '.......................ojHHHhho.',
    '........................ojHhho..',
    '.........................oooo...',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
