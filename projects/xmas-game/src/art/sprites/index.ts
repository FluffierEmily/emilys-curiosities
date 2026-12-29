// Every sprite of the art track, by name. The render script and the test read this list,
// so a new sprite needs only a line here.
import type { Sprite } from '../sprite.ts';
import { DAGGER_ELF_READY, DAGGER_ELF_REST, DAGGER_ELF_RUN_A, DAGGER_ELF_RUN_B, DAGGER_ELF_STAB } from './dagger-elf.ts';
import { DEER_GRAZE, DEER_RUN_A, DEER_RUN_B, DEER_STAND } from './deer.ts';
import {
  KRAMPUS_CHAIN,
  KRAMPUS_READY,
  KRAMPUS_WALK_A,
  KRAMPUS_WALK_B,
  TINSEL_SNAKE_A,
  TINSEL_SNAKE_B,
  TINSEL_WRAP_A,
  TINSEL_WRAP_B,
  YULE_CAT_POUNCE,
  YULE_CAT_READY,
  YULE_CAT_SIT,
  YULE_CAT_STALK_A,
  YULE_CAT_STALK_B,
} from './hunters.ts';
import { MAP_HUNTER_SPRITES } from './map-hunters.ts';
import { NEEDLE_TREE } from './needle-tree.ts';
import { PLAYER_COARSE } from './player.ts';
import { PRESENT } from './present.ts';
import { SNOWMAN } from './snowman.ts';
import { TREE } from './tree.ts';
import { DRIFTWOOD_TWIGS, TWIGS } from './twigs.ts';
import { WOLF_LEAP, WOLF_READY, WOLF_REST, WOLF_RUN_A, WOLF_RUN_B } from './wolf.ts';

export const SPRITES: Record<string, Sprite> = {
  player: PLAYER_COARSE,
  snowman: SNOWMAN,
  tree: TREE,
  present: PRESENT,
  wolfRunA: WOLF_RUN_A,
  wolfRunB: WOLF_RUN_B,
  wolfReady: WOLF_READY,
  wolfLeap: WOLF_LEAP,
  wolfRest: WOLF_REST,
  needleTree: NEEDLE_TREE,
  twigs: TWIGS,
  driftwoodTwigs: DRIFTWOOD_TWIGS,
  deerStand: DEER_STAND,
  deerGraze: DEER_GRAZE,
  deerRunA: DEER_RUN_A,
  deerRunB: DEER_RUN_B,
  daggerElfRunA: DAGGER_ELF_RUN_A,
  daggerElfRunB: DAGGER_ELF_RUN_B,
  daggerElfReady: DAGGER_ELF_READY,
  daggerElfStab: DAGGER_ELF_STAB,
  daggerElfRest: DAGGER_ELF_REST,
  tinselSnakeA: TINSEL_SNAKE_A,
  tinselSnakeB: TINSEL_SNAKE_B,
  tinselWrapA: TINSEL_WRAP_A,
  tinselWrapB: TINSEL_WRAP_B,
  yuleCatStalkA: YULE_CAT_STALK_A,
  yuleCatStalkB: YULE_CAT_STALK_B,
  yuleCatReady: YULE_CAT_READY,
  yuleCatPounce: YULE_CAT_POUNCE,
  yuleCatSit: YULE_CAT_SIT,
  krampusWalkA: KRAMPUS_WALK_A,
  krampusWalkB: KRAMPUS_WALK_B,
  krampusReady: KRAMPUS_READY,
  krampusChain: KRAMPUS_CHAIN,
  ...MAP_HUNTER_SPRITES,
};
