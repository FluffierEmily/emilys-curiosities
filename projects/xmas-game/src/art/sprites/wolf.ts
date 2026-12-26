import { WOLF_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The wolf, facing right: the engine mirrors it when it faces left. A thick ruff on its neck,
// a long snout, pointed ears, a bushy tail, and a yellow eye. The light comes from the upper
// left, so the fur goes from the light back, over the flank, to the dark belly, and the two
// legs of its far side are darker than the two of its near side. Every pose has the same
// size, 28 by 18 pixels, and the same anchor, so that one pose swaps for the next without a
// jump. The anchor is the middle of its body, 5 pixels above the ground under its paws.

/**
 * The first frame of the run: the legs are gathered under the arched back, and the paws
 * are off the ground.
 */
export const WOLF_RUN_A: Sprite = {
  rows: [
    '............................',
    '............................',
    '....................o..o....',
    '...................oFooVo...',
    '........ooooooo...oFFoVVo...',
    '.....oooFFFFFFFooooFfffVo...',
    '...ooFFFFFFFFFFFFFFFfffffo..',
    '..oFFFffffffffffFFFfffGfffo.',
    '.oFFfffffffffffffffFFFFFFFKo',
    'oFfffffVVVVVVVfffVVVVVVVVVo.',
    'oFfofVVvvvvvvfVVVFVooooooo..',
    'oFfVoVVVVvvvvVVVooo.........',
    'oFfVooVVVvvvoVVVo...........',
    '.ofVo.oVVVooVVVo............',
    '.oVvo..oVVooVVo.............',
    '..oo...oVVVoVVVo............',
    '........ooo.ooo.............',
    '............................',
  ],
  palette: WOLF_KEY,
  anchorX: 13,
  anchorY: 12,
};

/**
 * The second frame of the run: the body is stretched flat, the front legs reach ahead,
 * the hind legs push back, and the tail streams behind.
 */
export const WOLF_RUN_B: Sprite = {
  rows: [
    '............................',
    '............................',
    '............................',
    '....................o..o....',
    '...................oFooVo...',
    '......oooooooooooooFFoVVo...',
    '..ooooFFFFFFFFFFFFFFfffVo...',
    '.oFFFFFFfffffffffFFFfffffo..',
    'oFffffffffffffffffffffGfffo.',
    'ofVVofffVVVVVVVffffFFFFFFFKo',
    'oVvofVVVvvvvvvvVVVFVVVVVVVo.',
    '.ooVVVVovvvooooVVVVvvvoooo..',
    '.oVVVoovvvo....ooVVVVovvvvo.',
    'oVVVoovvvo.......ooVVVVovvvo',
    'oVVoovvoo..........ooVVVVoo.',
    '.oo..oo..............ooVVVo.',
    '.......................ooo..',
    '............................',
  ],
  palette: WOLF_KEY,
  anchorX: 13,
  anchorY: 12,
};

/**
 * Ready to leap, the pose that warns the player: crouched with its chest on the ground and
 * its front legs stretched ahead. The shoulders are the highest part of the body, the back
 * falls from them to the folded hind legs, and the tail points straight behind. The head is
 * level and points at the prey, both ears stand above the line of the back, and the teeth
 * are bared under an angry brow. There is air under the chin, under the tail, and under the
 * belly, so that the outline alone reads as a crouching wolf.
 */
export const WOLF_READY: Sprite = {
  rows: [
    '............................',
    '............................',
    '............................',
    '...................o...o....',
    '..................oFo.oVo...',
    '.................oFFo.oVo...',
    '............oooo.oFFfoVVo...',
    '.........oooFFFFoFFFffoofo..',
    '.....ooooFFFFFffFFFffffGffo.',
    '...ooFFFFfffffffffffFFFFFFKo',
    '.ooFFfffffVVffffVVVVVWrWrWo.',
    'oFFfffffffVVffffVVVooooooo..',
    'oVVVVfVVVVvvfffVVVo.........',
    '.ooooVVVVVvvfffVVVo.........',
    '....oVVVvvoooofVVVooooo.....',
    '....oVVVVVo..offffffffooo...',
    '....oVVVVVVo.oVVVVVVffovvo..',
    '.....oooooo...ooooooooooo...',
  ],
  palette: WOLF_KEY,
  anchorX: 13,
  anchorY: 12,
};

/**
 * The leap: stretched out in the air, the front paws ahead, the hind legs and the tail
 * trailing, the ears laid back, and the mouth wide open.
 */
export const WOLF_LEAP: Sprite = {
  rows: [
    '............................',
    '............................',
    '.............oo.oo..........',
    '............oFFoVVooo.......',
    '.........oooooFFfffffoo.....',
    '......oooFFFFFFfffoGfffoo...',
    '....ooFFFfffffffFFFFFFFFKo..',
    '.oooFFfffffffffVVVVWrWrWo...',
    'oFFFFfffVVVVVffVVVrrHHro....',
    'offVofVVvvvvvVVVVVVVWVVo....',
    'oVvoVVVVvvvooVVVVvvvvoooo...',
    '.oVVVVvvvvo..ooVVVVVVvvvvoo.',
    'oVVVvvvvoo.....ooooVVVVVVvvo',
    '.ooooooo...........oooVVVVo.',
    '......................oooo..',
    '............................',
    '............................',
    '............................',
  ],
  palette: WOLF_KEY,
  anchorX: 13,
  anchorY: 12,
};

/**
 * The rest after a leap: sitting, spent. The haunches and the tail lie on the ground, the
 * front legs stand straight, and the hunched back rises steeply from the tail to the head,
 * so that the outline is a tall triangle, unlike the long and low outline of every other
 * pose. The eye is half shut under a heavy lid, and the tongue hangs out of the mouth.
 */
export const WOLF_REST: Sprite = {
  rows: [
    '............................',
    '...................o..o.....',
    '..................oFooVo....',
    '.................oFFoVVo....',
    '...............ooFFfffVo....',
    '.............ooFFFFffoffo...',
    '............oFFFFffffGfffo..',
    '...........oFFFfffFFFFFFFKo.',
    '..........oFFFfffffVVVVHHo..',
    '.........oFFffffffVooooHHo..',
    '.........oFFffffffVVo..oHo..',
    '........oFFfffffffVVo...o...',
    '........oFfffVVffVvo........',
    '........oFfffVvffVvo........',
    '..oooooooFffVVoffVvo........',
    '.oFFFfffofVVVVoffVvo........',
    'ofVVVVVVoVVVVVofffvvo.......',
    '.ooooooooooooooooooo........',
  ],
  palette: WOLF_KEY,
  anchorX: 13,
  anchorY: 12,
};
