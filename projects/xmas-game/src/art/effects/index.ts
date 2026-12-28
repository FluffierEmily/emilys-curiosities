// The effect sprites of the art track, by name: the flame and the blood on an enemy, the
// snowballs of the air fryer and of the razor, the heart that heals her, and the nails of the
// suburb. One character is one pixel of the game, as in the forest set. The render script reads this list.
import type { Sprite } from '../sprite.ts';
import { DRIP_A, DRIP_B, DRIP_C, SPLAT_A, SPLAT_B, SPLAT_C } from './blood.ts';
import { FLAME_A, FLAME_B, FLAME_C, FLAME_D } from './flame.ts';
import { HEART_BEAT, HEART_REST } from './heart.ts';
import { NAIL_BENT, NAIL_LEFT, NAIL_RIGHT, NAIL_STRAIGHT } from './nail.ts';
import { BALL_BLOOD, BALL_FIRE_A, BALL_FIRE_B } from './snowballs.ts';

export const EFFECT_ART = {
  flameA: FLAME_A,
  flameB: FLAME_B,
  flameC: FLAME_C,
  flameD: FLAME_D,
  dripA: DRIP_A,
  dripB: DRIP_B,
  dripC: DRIP_C,
  splatA: SPLAT_A,
  splatB: SPLAT_B,
  splatC: SPLAT_C,
  ballFireA: BALL_FIRE_A,
  ballFireB: BALL_FIRE_B,
  ballBlood: BALL_BLOOD,
  heartRest: HEART_REST,
  heartBeat: HEART_BEAT,
  nailStraight: NAIL_STRAIGHT,
  nailRight: NAIL_RIGHT,
  nailLeft: NAIL_LEFT,
  nailBent: NAIL_BENT,
} satisfies Record<string, Sprite>;
