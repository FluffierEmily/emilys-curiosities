import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Mate: a short, wide mug of clear glass with a handle at the right, full of yellow-green
 * tea. The string of the tea bag comes over the rim, and its paper tag hangs in front of the
 * glass. The empty part of the glass above the tea is see-through. The tag has no letters.
 * The anchor is the middle of the picture.
 */
export const MATE: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '...........ww...................',
    '...oooooooWoooooooooooo.........',
    '...o.a....W..w........o.........',
    '...o.a....W..w........oooooo....',
    '...oyayyyyWyyyyyyyyTeeoaaaaao...',
    '...oTaTTTTWTTTTTTTTeeeoooooao...',
    '...oTaTTTTWTTTTTTTTeeeo...oao...',
    '...oTaTTTTWTTTTTTTTeeeo...oao...',
    '...oTaTTToooTTTTTTTeeeo...oao...',
    '...oTaTTommmoTTTTTTeeeo...oao...',
    '...oTaTTomPmoTTTTTTeeeoooooao...',
    '...oTaTTomPmoTTTTTTeeeoaaaaao...',
    '...oTaTTommmoTTTTTTeeeoooooo....',
    '...oTaTToooooTTTTTTeeeo.........',
    '...oTTTTTTTTTTTTTTeeeeo.........',
    '...oTTTTTTTTTTTTTeeeeeo.........',
    '...oeeeeeeeeeeeeeeeeeeo.........',
    '...oaWaaaaaaaaaaaaaaaao.........',
    '....oooooooooooooooooo..........',
    '................................',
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
