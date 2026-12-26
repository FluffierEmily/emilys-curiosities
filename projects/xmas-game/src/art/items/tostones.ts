import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The bag of tostones: a sealed green snack bag, with a crimped seal and a zigzag edge at
 * the top and at the bottom. The front shows three tostones, which are flat golden discs
 * of fried plantain. The bag has no logo and no letters.
 * The anchor is the middle of the picture.
 */
export const TOSTONES: Sprite = {
  rows: [
    '.......o.o.o.o.oo.o.o.o.o.......',
    '......oMoMoMoMoMMoMoMoMoMo......',
    '......oMlMlMlMlMlMlMlMlMlo......',
    '......oMlMlMlMlMlMlMlMlMlo......',
    '......oPPPPPPPPPPPPPPPPPPo......',
    '.....olMMlllllllllllllllPpo.....',
    '....olMMllllllllllllllllPPpo....',
    '....olMMllllllllllllllllPPpo....',
    '...olMMlllllllyyGGlllllllPPpo...',
    '...olMMllllllyyGGGGllllllPPpo...',
    '...olMMlllllyyGGgGGglllllPPpo...',
    '...olMMlllllyGGgGGGglllllPPpo...',
    '...olMMlllllGGGGGgGtlllllPPpo...',
    '...olMMllllllGGGGgtllllllPPpo...',
    '...olMMlllllllggttlllllllPPpo...',
    '...olMMllyyGGllllllyyGGllPPpo...',
    '...olMMlyyGGGGllllyyGGGGlPPpo...',
    '...olMlyyGGgGGgllyyGGgGGgPPpo...',
    '...olllyGGgGGGgllyGGgGGGgPPpo...',
    '...olllGGGGGgGtllGGGGGgGtPPpo...',
    '...ollllGGGGgtllllGGGGgtlPPpo...',
    '...olllllggttllllllggttllPPpo...',
    '...olllllllllllllllllllllPPpo...',
    '....olllllllllllllllllllPPpo....',
    '....olllllllllllllllllPPPppo....',
    '.....oPPPPPPPPPPPPPPPPPPppo.....',
    '......oppppppppppppppppppo......',
    '......olPlPlPlPlPlPlPlPlPo......',
    '......olPlPlPlPlPlPlPlPlPo......',
    '......oPoPoPoPoPPoPoPoPoPo......',
    '.......o.o.o.o.oo.o.o.o.o.......',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
