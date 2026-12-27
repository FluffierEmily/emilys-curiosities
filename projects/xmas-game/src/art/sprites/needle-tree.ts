import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/** A wild needle tree of the shore: ragged tiers of needles with gaps between them, snow on the side of the
 * wind, and a bare trunk. It has no baubles and no star, so that it is not taken for a Christmas tree. The
 * anchor is the foot of the trunk. */
export const NEEDLE_TREE: Sprite = {
  rows: [
    '.........o.........',
    '........oPo........',
    '........olo........',
    '.......olPpo.......',
    '......oWlPppo......',
    '.....oWlPPPppo.....',
    '......ooPPpoo......',
    '.......olPpo.......',
    '.....oWWlPPppo.....',
    '....oWlPPlPPppo....',
    '...oPlPoPPPpoppo...',
    '....oo.olPpo.oo....',
    '......oWlPPpo......',
    '....ooWlPPPPpoo....',
    '...oWWlPPlPPPppo...',
    '..oWlPPPPPPlPPppo..',
    '.oPlPoPPlPPPpoPppo.',
    '..oo.oolPPPpoo.oo..',
    '.....oWlPPPPpo.....',
    '...ooWWlPPlPPpoo...',
    '..oWWlPPPPPPPPppo..',
    '.oWlPPPlPPPlPPPppo.',
    'oPlPPoPPPlPPPoPpppo',
    '.ooo.ooopppooo.ooo.',
    '........oBbo.......',
    '........oBbo.......',
    '......ooWBbwoo.....',
    '.......ooooooo.....',
  ],
  palette: SPRITE_KEY,
  anchorX: 9,
  anchorY: 26,
};
