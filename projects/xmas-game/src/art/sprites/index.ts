// Every sprite of the art track, by name. The render script and the test read this list,
// so a new sprite needs only a line here.
import type { Sprite } from '../sprite.ts';
import { PLAYER } from './player.ts';
import { PRESENT } from './present.ts';
import { SNOWMAN } from './snowman.ts';
import { TREE } from './tree.ts';
import { WOLF_LEAP, WOLF_READY, WOLF_REST, WOLF_RUN_A, WOLF_RUN_B } from './wolf.ts';

export const SPRITES: Record<string, Sprite> = {
  player: PLAYER,
  snowman: SNOWMAN,
  tree: TREE,
  present: PRESENT,
  wolfRunA: WOLF_RUN_A,
  wolfRunB: WOLF_RUN_B,
  wolfReady: WOLF_READY,
  wolfLeap: WOLF_LEAP,
  wolfRest: WOLF_REST,
};
