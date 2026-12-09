import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * Her, standing and facing the viewer: straight black hair with a fringe, a white suit over
 * a red shirt, black shoes, and the pink heart of her necklace under the red scarf. The tail
 * of the scarf blows to the left. The anchor is the middle of her body, 5 pixels above the
 * soles of her shoes.
 */
export const PLAYER: Sprite = {
  rows: [
    '.....ooooooo..',
    '....oKkkKKKKo.',
    '...oKkKKKKKKKo',
    '...oKKKKKKKKKo',
    '...oKKSSSSSKKo',
    '...oKSKSSSKSKo',
    '...oKsSSSSSsKo',
    '...oqRRRRRRRRo',
    '.ooRRRRRRRRRro',
    'oRRRoWWHrHWwo.',
    'orrooWWrHrWwo.',
    '.oo.oWWWWWWwo.',
    '....oSWWWwwSo.',
    '.....oWWoWwo..',
    '.....oWWoWwo..',
    '.....oWWoWwo..',
    '.....oKKoKKo..',
    '.....ooooooo..',
  ],
  palette: SPRITE_KEY,
  anchorX: 8,
  anchorY: 12,
};
