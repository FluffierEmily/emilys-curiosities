// The item sprites of the art track, by the id of the item: 32 by 32 pixels each, where a
// sprite of the forest set has about 16. One pixel of an item is half a pixel of a character.
// The render script and the test read this list. Every item of the game is here.
import type { Sprite } from '../sprite.ts';
import { AIR_FRYER } from './air-fryer.ts';
import { HEATED_BLANKET } from './heated-blanket.ts';
import { KAISERSCHMARRN } from './kaiserschmarrn.ts';
import { LINT_ROLLER } from './lint-roller.ts';
import { MATCHA } from './matcha.ts';
import { MATE } from './mate.ts';
import { MERCI } from './merci.ts';
import { MOCHA } from './mocha.ts';
import { MORO } from './moro.ts';
import { NECKLACE } from './necklace.ts';
import { PJS } from './pjs.ts';
import { RAZOR } from './razor.ts';
import { RICKY_BLUE } from './ricky-blue.ts';
import { SALAD } from './salad.ts';
import { SPROUTS } from './sprouts.ts';
import { TOSTONES } from './tostones.ts';
import { WEIGHTS } from './weights.ts';

export const ITEM_ART = {
  mocha: MOCHA,
  kaiserschmarrn: KAISERSCHMARRN,
  necklace: NECKLACE,
  rickyBlue: RICKY_BLUE,
  mate: MATE,
  matcha: MATCHA,
  sprouts: SPROUTS,
  merci: MERCI,
  weights: WEIGHTS,
  salad: SALAD,
  moro: MORO,
  tostones: TOSTONES,
  pjs: PJS,
  airFryer: AIR_FRYER,
  razor: RAZOR,
  lintRoller: LINT_ROLLER,
  heatedBlanket: HEATED_BLANKET,
} satisfies Record<string, Sprite>;
