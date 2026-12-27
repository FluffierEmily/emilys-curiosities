import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The dagger elf, facing right: the engine mirrors it when it faces left. A red coat and a green hat, the
// other way round than the elf that throws, and a bright dagger in each hand. Every pose has the same size
// and the same anchor, the middle of its body, 5 pixels above the ground.

/** The first frame of the run: long steps, one dagger ahead and one behind. */
export const DAGGER_ELF_RUN_A: Sprite = {
  rows: [
    '.WW...................',
    '.oPo..................',
    '..oPPoo...............',
    '..oPPPPoo.............',
    '...oPPPPPo............',
    '..oRRRRRRRo...........',
    '.osoSSSSKSo...........',
    '..ooSSSSSSSo..........',
    '....oSSSKKo....W......',
    '...oRRRRRRooo.oWWo....',
    '..oRRRRRRRRSSoWWo.....',
    '.WoRrRRRRRooGGo.......',
    '.WWKKKKGKKo.oo........',
    '..WoRRRRRRo...........',
    '...oPPooPPPo..........',
    '..oPPo..oPPo..........',
    '.oKKo....oKKo.........',
    '..oo......oo..........',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 12,
};

/** The second frame of the run: the feet pass each other. */
export const DAGGER_ELF_RUN_B: Sprite = {
  rows: [
    '.WW...................',
    '.oPo..................',
    '..oPPoo...............',
    '..oPPPPoo.............',
    '...oPPPPPo............',
    '..oRRRRRRRo...........',
    '.osoSSSSKSo...........',
    '..ooSSSSSSSo..........',
    '....oSSSKKo....W......',
    '...oRRRRRRooo.oWWo....',
    '..oRRRRRRRRSSoWWo.....',
    '.WoRrRRRRRooGGo.......',
    '.WWKKKKGKKo.oo........',
    '..WoRRRRRRo...........',
    '....oPPPPo............',
    '....oPoPPo............',
    '....oKKKKKo...........',
    '.....ooooo............',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 12,
};

/** Both daggers up: the pose that warns her before the stab. */
export const DAGGER_ELF_READY: Sprite = {
  rows: [
    '.oWo.........oWo......',
    '.oWWo.......oWWo......',
    '..oWWo......oWWo......',
    '...oGGoPoo.oGGo.......',
    '....oSoPPPooSo........',
    '....oRoPPPPoRo........',
    '....oRRRRRRRRRo.......',
    '....osoSSKSKRo........',
    '.....oSSSSSSo.........',
    '.....oSKKKKSo.........',
    '.....oRRRRRo..........',
    '.....oRRRRRRo.........',
    '.....oKKGKKKo.........',
    '.....oRRRRRRo.........',
    '.....oPPooPPo.........',
    '....oPPo..oPPo........',
    '....oKKKo.oKKKo.......',
    '.....ooo...ooo........',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 12,
};

/** The lunge, with both blades ahead. */
export const DAGGER_ELF_STAB: Sprite = {
  rows: [
    '......................',
    '......................',
    '......................',
    '..oPoo................',
    '...oPPPoo.............',
    '....oPPPPPo...........',
    '....oRRRRRRRo.........',
    '...osoSSSKKSo.........',
    '.....oSSSSSSSo........',
    '.....ooSSKKKooooooo...',
    '...ooRRRRRRRRSSGWWWWWo',
    '..oRRRRRRRRRoooGoooooo',
    '..oRRRRRRRRRRSSGWWWWWo',
    '..oKKKGKKKoooooGooooo.',
    '..oRRRRRRo............',
    '.oPPPooPPPo...........',
    'oPPo....oPPPo.........',
    'oKo.......oKKo........',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 12,
};

/** After a stab: bent over, with the daggers down. */
export const DAGGER_ELF_REST: Sprite = {
  rows: [
    '......................',
    '......................',
    '..oo..................',
    '.oPPoo................',
    '..oPPPPoo.............',
    '...oPPPPPo............',
    '..oRRRRRRRo...........',
    '.osoSSSKSKo...........',
    '..ooSSSSSSo...........',
    '....oSKKSo............',
    '...oRRRRRRo...........',
    '..oRRRRRRRRo..........',
    '..oSKKGKKKSo..........',
    '..oGoRRRRoGo..........',
    '..oWoPPPPoWo..........',
    '..oWoPooPoWo..........',
    '...ooKKoKKoo..........',
    '.....oo.oo............',
  ],
  palette: SPRITE_KEY,
  anchorX: 7,
  anchorY: 12,
};
