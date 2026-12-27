import { DEER_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// A deer, facing right: the engine mirrors it when it faces left. The light comes from the upper left.
// Every pose has the same size and the same anchor, the middle of its body, 5 pixels above the ground.

/** It holds its head up and listens. */
export const DEER_STAND: Sprite = {
  rows: [
    '...............A..A..A..',
    '...............A.AA..A..',
    '...............AA.A.AA..',
    '................AAAAA...',
    '..............ooofoo....',
    '..............ofoffFo...',
    '...............offKffo..',
    '...............offfffKo.',
    '...............ofFoooo..',
    '..............offFo.....',
    '.oooooooooooooffFfo.....',
    'oWFFFFFFFFFFFFfffFo.....',
    'oWfffffffffffffffFo.....',
    'oWfffffffffffffffo......',
    '.oVffffffffffffVo.......',
    '.oVVVwwwwwwwVVVVo.......',
    '.oVvoooooooooVVvo.......',
    '.oVvo.......oVovo.......',
    '.oVovo......oVovo.......',
    '.oVovo......oVovo.......',
    '.oVovo......oVovo.......',
    '.oKoKo......oKoKo.......',
  ],
  palette: DEER_KEY,
  anchorX: 10,
  anchorY: 16,
};

/** It looks for grass under the snow. */
export const DEER_GRAZE: Sprite = {
  rows: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '.oooooooooooooo.........',
    'oWFFFFFFFFFFFFFo........',
    'oWffffffffffffffo.......',
    'oWfffffffffffffffo......',
    '.oVffffffffffffVffo.A.A.',
    '.oVVVwwwwwwwVVVVoffoAAA.',
    '.oVvoooooooooVVvooffoo..',
    '.oVvo.......oVovo.ofoffo',
    '.oVovo......oVovo.offKfo',
    '.oVovo......oVovo..offfo',
    '.oVovo......oVovo..oofKo',
    '.oKoKo......oKoKo....oo.',
  ],
  palette: DEER_KEY,
  anchorX: 10,
  anchorY: 16,
};

/** The first frame of the run: the legs are gathered under the body, and the tail is up. */
export const DEER_RUN_A: Sprite = {
  rows: [
    '........................',
    '........................',
    '................A..A....',
    '................A.AA.A..',
    '................AAAAAA..',
    '...............ooffoo...',
    '...............ofoffFo..',
    '................offKffo.',
    '................offfffKo',
    'oo.............offFoooo.',
    'oWo...........offFo.....',
    'oWWoooooooooooffFfo.....',
    '.oWFFFFFFFFFFFffffo.....',
    '..offfffffffffffffo.....',
    '..offffffffffffffVo.....',
    '..oVffffffffffffVo......',
    '..oVVwwwwwwwwVVVVo......',
    '...oVVoooooooVVVo.......',
    '...ooVVo..oovVVo........',
    '....oVvVo.oVvVo.........',
    '.....oKoKooKoKo.........',
    '.......o....o...........',
  ],
  palette: DEER_KEY,
  anchorX: 10,
  anchorY: 16,
};

/** The second frame of the run: the legs reach far ahead and behind. */
export const DEER_RUN_B: Sprite = {
  rows: [
    '........................',
    '........................',
    '................A..A....',
    '................A.AA.A..',
    '................AAAAAA..',
    '...............ooffoo...',
    '...............ofoffFo..',
    '................offKffo.',
    '................offfffKo',
    'oo.............offFoooo.',
    'oWo...........offFo.....',
    'oWWoooooooooooffFfo.....',
    '.oWFFFFFFFFFFFffffo.....',
    '..offfffffffffffffo.....',
    '..offffffffffffffVo.....',
    '.oVVfffffffffffVVVoo....',
    'oVVVowwwwwwwwwoVVVVVoo..',
    'oVVooooooooooooooVVoVVo.',
    'oVvo..............oovvVo',
    '.oKo................ooKo',
    '..o...................o.',
    '........................',
  ],
  palette: DEER_KEY,
  anchorX: 10,
  anchorY: 16,
};
