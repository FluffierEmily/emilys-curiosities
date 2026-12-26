import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * A decorated Christmas tree in snow: three tiers of pine with snow on their upper edges,
 * red and gold baubles, a gold star, and a mound of snow round the trunk. Only the mound is
 * the base that blocks. The anchor is the foot of the trunk, in the middle of the base.
 */
export const TREE: Sprite = {
  rows: [
    '.........o.........',
    '........oGo........',
    '.......oGyGo.......',
    '.......olGPo.......',
    '.......oWPpo.......',
    '......oWlPPwo......',
    '.....olPPPRPpo.....',
    '....olPGPPPPppo....',
    '...olPPPPPPPpppo...',
    '....oopppppppoo....',
    '....oWWlPPPPPwo....',
    '...oWlPPRPPPPppo...',
    '...olPPPPPPPGppo...',
    '..olPGPPPPRPPPppo..',
    '.olPPPPPPPPPPGpppo.',
    '..oopppppppppppoo..',
    '..oWWlPPPPPPPPpwo..',
    '..oWlPGPPPPRPPppo..',
    '.olPPPPPPPPPPPGppo.',
    'olPRPPPPPGPPPRPpppo',
    'oPPPPPRPPPPPppppppo',
    '.oooooooBBbooooooo.',
    '.......oBBbo.......',
    '.....ooWBBbwoo.....',
    '....oWWWWBbWwwo....',
    '.....ooooooooo.....',
  ],
  palette: SPRITE_KEY,
  anchorX: 9,
  anchorY: 24,
};
