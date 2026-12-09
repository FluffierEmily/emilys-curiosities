// The picture of each item for the album. Four items have their sprite of the art track, of
// 32 by 32 pixels (`src/art/items`). The other nine keep a stand-in of 5 by 5 until the art
// track draws them: it repeats the shape and the color of the item's icon in the HUD
// (`ITEM_ICONS` in `src/engine/draw.ts`).
import type { ItemId } from '../game/types';
import { ITEM_ART } from './items/index.ts';
import type { Sprite } from './sprite';

function icon(color: number, rows: string[]): Sprite {
  return { rows, palette: { '#': color }, anchorX: 2, anchorY: 2 };
}

export const ITEM_SPRITES: Record<ItemId, Sprite> = {
  mocha: ITEM_ART.mocha,
  mate: icon(0x2e7d32, ['.###.', '#####', '#####', '#####', '.###.']),
  sprouts: icon(0x9ccc3c, ['..#..', '.###.', '#####', '.###.', '..#..']),
  merci: icon(0x7b3fa0, ['#####', '#####', '#####', '#####', '#####']),
  salad: icon(0xf5d327, ['.....', '#####', '#####', '.###.', '.###.']),
  weights: icon(0x7d8790, ['#...#', '#...#', '#####', '#...#', '#...#']),
  matcha: icon(0x26a69a, ['..#..', '..#..', '.###.', '.###.', '#####']),
  kaiserschmarrn: ITEM_ART.kaiserschmarrn,
  moro: icon(0x5d4037, ['.###.', '#...#', '#...#', '#...#', '.###.']),
  tostones: icon(0x4fc3f7, ['.###.', '.###.', '.###.', '.###.', '.###.']),
  pjs: icon(0xd81b60, ['#####', '#...#', '#...#', '#...#', '#####']),
  necklace: ITEM_ART.necklace,
  rickyBlue: ITEM_ART.rickyBlue,
};
