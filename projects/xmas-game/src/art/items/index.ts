// The item sprites of the art track, by the id of the item: 32 by 32 pixels each, where a
// sprite of the forest set has about 16. One pixel of an item is half a pixel of a character.
// The render script and the test read this list. An item that is not here keeps its stand-in
// in `src/art/item-icons.ts`.
import type { Sprite } from '../sprite.ts';
import { KAISERSCHMARRN } from './kaiserschmarrn.ts';
import { MOCHA } from './mocha.ts';
import { NECKLACE } from './necklace.ts';
import { RICKY_BLUE } from './ricky-blue.ts';

export const ITEM_ART = {
  mocha: MOCHA,
  kaiserschmarrn: KAISERSCHMARRN,
  necklace: NECKLACE,
  rickyBlue: RICKY_BLUE,
} satisfies Record<string, Sprite>;
