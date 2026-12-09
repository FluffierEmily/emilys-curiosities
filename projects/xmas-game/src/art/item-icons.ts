// A stand-in picture of each item for the album, until the art track draws the item sprites.
// Each one repeats the shape and the color of the item's icon in the HUD (`ITEM_ICONS` in
// `src/engine/draw.ts`). The art track replaces both with one sprite for each item.
import type { ItemId } from '../game/types';
import type { Sprite } from './sprite';

function icon(color: number, rows: string[]): Sprite {
  return { rows, palette: { '#': color }, anchorX: 2, anchorY: 2 };
}

export const ITEM_SPRITES: Record<ItemId, Sprite> = {
  mocha: icon(0xd0262b, ['.....', '####.', '#####', '#####', '####.']),
  mate: icon(0x2e7d32, ['.###.', '#####', '#####', '#####', '.###.']),
  sprouts: icon(0x9ccc3c, ['..#..', '.###.', '#####', '.###.', '..#..']),
  merci: icon(0x7b3fa0, ['#####', '#####', '#####', '#####', '#####']),
  salad: icon(0xf5d327, ['.....', '#####', '#####', '.###.', '.###.']),
  weights: icon(0x7d8790, ['#...#', '#...#', '#####', '#...#', '#...#']),
  matcha: icon(0x26a69a, ['..#..', '..#..', '.###.', '.###.', '#####']),
  kaiserschmarrn: icon(0xd9a066, ['..#..', '..#..', '#####', '..#..', '..#..']),
  moro: icon(0x5d4037, ['.###.', '#...#', '#...#', '#...#', '.###.']),
  tostones: icon(0x4fc3f7, ['.###.', '.###.', '.###.', '.###.', '.###.']),
  pjs: icon(0xd81b60, ['#####', '#...#', '#...#', '#...#', '#####']),
  necklace: icon(0xff8fc0, ['.#.#.', '#####', '#####', '.###.', '..#..']),
  rickyBlue: icon(0xf28c28, ['.....', '##.##', '##.##', '##.##', '.....']),
};
