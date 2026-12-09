// The one palette of the forest set: at most 24 colors. Pure data, so that the engine, the
// menus, and the render script of the art track can all read it. Where a color of `COLORS`
// in `src/engine/draw.ts` fits, the value is the same.

export const PALETTE = {
  /** The dark edge of 1 pixel round every sprite, and the color of a ground shadow. */
  outline: 0x2b3440,
  /** The ground of the winter forest: the snow, its specks, and its drifts. */
  snow: 0xe4ecf3,
  speck: 0xc8d5e2,
  drift: 0xf6f9fc,
  /** Her suit, a snowman, and the snow on a tree. The shade is the side away from the light. */
  white: 0xffffff,
  whiteShade: 0xb8c8dc,
  /** Her hair, her shoes, and coal. */
  hair: 0x16110e,
  hairShine: 0x4a5568,
  skin: 0xd6a072,
  skinShade: 0xb9804f,
  /** Her scarf and her shirt, the wrapping paper, and a bauble. */
  red: 0xd0262b,
  redDark: 0x9a1b27,
  redLight: 0xf0625c,
  /** The ears and the noses of the two orange cats. */
  pink: 0xff8fc0,
  carrot: 0xee8a26,
  /** A ribbon, a star, and a bauble. Also her necklace: the chain, and the woven heart. */
  gold: 0xf2c14e,
  goldDark: 0xc48a2c,
  goldLight: 0xffe89a,
  /** A tree, and what a snowman wears. */
  pine: 0x2f6e3b,
  pineDark: 0x1f4f33,
  pineLight: 0x4f9a55,
  wood: 0x8a5a2b,
  woodDark: 0x5c3a1c,
} as const;

/**
 * The character of each color in the rows of a sprite. Every sprite of the forest set uses
 * this one key as its palette, so that a character means the same color in each of them.
 * `.` is see-through.
 */
export const SPRITE_KEY: Record<string, number> = {
  o: PALETTE.outline,
  W: PALETTE.white,
  w: PALETTE.whiteShade,
  K: PALETTE.hair,
  k: PALETTE.hairShine,
  S: PALETTE.skin,
  s: PALETTE.skinShade,
  R: PALETTE.red,
  r: PALETTE.redDark,
  q: PALETTE.redLight,
  H: PALETTE.pink,
  C: PALETTE.carrot,
  G: PALETTE.gold,
  g: PALETTE.goldDark,
  y: PALETTE.goldLight,
  P: PALETTE.pine,
  p: PALETTE.pineDark,
  l: PALETTE.pineLight,
  B: PALETTE.wood,
  b: PALETTE.woodDark,
};

/**
 * The colors that only the item sprites use: at most 12. An item uses the colors of
 * `PALETTE` where they fit, and these where the forest set has none.
 */
export const ITEM_PALETTE = {
  /** The two orange cats: the lighter fur, and the stripes. */
  orangeLight: 0xf7b267,
  orangeDark: 0xb9581a,
  /** The muzzle of a cat, and the light side of the sleeve of the cup. */
  cream: 0xfdebc8,
  /** The plum compote beside the Kaiserschmarrn. */
  plum: 0x6e2a55,
  plumLight: 0xa3457c,
  /** The blue line round the plate. */
  china: 0x7fa8dc,
} as const;

/**
 * The character of each color in the rows of an item sprite: the key of the forest set, and
 * one more character for each color of `ITEM_PALETTE`.
 */
export const ITEM_KEY: Record<string, number> = {
  ...SPRITE_KEY,
  c: ITEM_PALETTE.orangeLight,
  t: ITEM_PALETTE.orangeDark,
  m: ITEM_PALETTE.cream,
  U: ITEM_PALETTE.plum,
  u: ITEM_PALETTE.plumLight,
  n: ITEM_PALETTE.china,
};

/** The ground of the winter forest, for a picture of a sprite on snow. */
export const FOREST_GROUND = { base: PALETTE.snow, speck: PALETTE.speck, drift: PALETTE.drift } as const;
