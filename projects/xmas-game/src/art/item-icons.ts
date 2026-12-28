// The picture of each item for the album: its sprite of the art track, of 32 by 32 pixels
// (`src/art/items`). Every item has one.
import type { ItemId } from '../game/types';
import { ITEM_ART } from './items/index.ts';
import type { Sprite } from './sprite';

export const ITEM_SPRITES: Record<ItemId, Sprite> = {
  mocha: ITEM_ART.mocha,
  mate: ITEM_ART.mate,
  sprouts: ITEM_ART.sprouts,
  merci: ITEM_ART.merci,
  salad: ITEM_ART.salad,
  weights: ITEM_ART.weights,
  matcha: ITEM_ART.matcha,
  kaiserschmarrn: ITEM_ART.kaiserschmarrn,
  moro: ITEM_ART.moro,
  tostones: ITEM_ART.tostones,
  pjs: ITEM_ART.pjs,
  airFryer: ITEM_ART.airFryer,
  razor: ITEM_ART.razor,
  lintRoller: ITEM_ART.lintRoller,
  heatedBlanket: ITEM_ART.heatedBlanket,
  necklace: ITEM_ART.necklace,
  rickyBlue: ITEM_ART.rickyBlue,
};
