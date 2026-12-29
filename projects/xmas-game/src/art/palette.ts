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
  /** A fold of her suit, where one part of it lies over another. */
  whiteFold: 0x8497b3,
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
  v: PALETTE.whiteFold,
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
 * The colors that only the item sprites use: at most 19, which is the 5 of iteration 2 and
 * the at most 14 of iteration 3. An item uses the colors of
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
  /** Clear glass: its one highlight, its thick base, an ice cube, and a drop of water. */
  glass: 0x9fd6ec,
  /** The Mate tea, and its side away from the light. */
  tea: 0xc3cb3d,
  teaDark: 0x93a029,
  /** The matcha, and the leaves of the sprouts. The light one is matcha in milk, and a stem. */
  matcha: 0x8fc254,
  matchaLight: 0xcfe6a4,
  /** The dumbbell, the mesh lid, and the stand of the sprouting jar. The shade is `hairShine`. */
  metal: 0x5a6473,
  metalLight: 0x8e9aaa,
  /** The glazed bowl of the potato-carrot salad, and its side away from the light. Its shine is `glass`. */
  blue: 0x3d7fc4,
  blueDark: 0x285a96,
  /** The pastel grip of the razor and its soap strip. */
  teal: 0x5fd0c2,
  tealDark: 0x2f968f,
  /** The handle of the razor is `pink`: these are its side away from the light, and its shine. */
  pinkDark: 0xd65c98,
  pinkLight: 0xffc6e0,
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
  a: ITEM_PALETTE.glass,
  T: ITEM_PALETTE.tea,
  e: ITEM_PALETTE.teaDark,
  M: ITEM_PALETTE.matcha,
  N: ITEM_PALETTE.matchaLight,
  D: ITEM_PALETTE.metal,
  d: ITEM_PALETTE.metalLight,
  X: ITEM_PALETTE.blue,
  Z: ITEM_PALETTE.blueDark,
  A: ITEM_PALETTE.teal,
  i: ITEM_PALETTE.tealDark,
  h: ITEM_PALETTE.pinkDark,
  j: ITEM_PALETTE.pinkLight,
};

/**
 * The colors that only the effect sprites use. A flame goes from `ember` at its edge over
 * `carrot` and `gold` to `goldLight` at its heart. Blood is `redDark` and `red`, and
 * `bloodDark` is its edge, so that a drop is not taken for the scarf or for a bauble.
 */
export const EFFECT_PALETTE = {
  ember: 0xcf3f16,
  bloodDark: 0x5c0f1c,
} as const;

/**
 * The character of each color in the rows of an effect sprite: the key of the items, and
 * one more character for each color of `EFFECT_PALETTE`.
 */
export const EFFECT_KEY: Record<string, number> = {
  ...ITEM_KEY,
  E: EFFECT_PALETTE.ember,
  x: EFFECT_PALETTE.bloodDark,
};

/**
 * The colors that only the wolf uses: its fur, from the back in the light to the belly in
 * the shade. A cool grey, so that it stands out on snow, on cobblestone, and on asphalt.
 * Its eye is `gold`, its nose is `hair`, its teeth are `white`, and its tongue is `pink`.
 */
export const WOLF_PALETTE = {
  furLight: 0xdbe2ea,
  fur: 0x8c97a8,
  furShade: 0x5f6a7c,
  /** The belly, and the two legs of the far side. */
  furDark: 0x3f4857,
} as const;

/**
 * The character of each color in the rows of a wolf sprite: the key of the forest set, and
 * one more character for each color of `WOLF_PALETTE`.
 */
export const WOLF_KEY: Record<string, number> = {
  ...SPRITE_KEY,
  F: WOLF_PALETTE.furLight,
  f: WOLF_PALETTE.fur,
  V: WOLF_PALETTE.furShade,
  v: WOLF_PALETTE.furDark,
};

/** The colors that only the deer use: the fur from the back in the light to the far legs, and the antlers. */
export const DEER_PALETTE = {
  furLight: 0xd2a877,
  fur: 0xa87848,
  furShade: 0x7d5531,
  furDark: 0x5a3b22,
  antler: 0xe6d6b4,
} as const;

/** The character of each color in the rows of a deer: the key of the forest set, and one more for each of `DEER_PALETTE`. */
export const DEER_KEY: Record<string, number> = {
  ...SPRITE_KEY,
  F: DEER_PALETTE.furLight,
  f: DEER_PALETTE.fur,
  V: DEER_PALETTE.furShade,
  v: DEER_PALETTE.furDark,
  A: DEER_PALETTE.antler,
};

/** The colors that only the hunters use: the fur of the Yule Cat, a blue light of the tinsel snake, the fur and the horns of Krampus, and the metal, the ghosts, and the yellow of the hunters of the maps. */
export const HUNTER_PALETTE = {
  catFur: 0x2a2530,
  catShine: 0x46404f,
  blueLight: 0x5aa9e6,
  krampusFur: 0x6b4a38,
  krampusShade: 0x452e25,
  horn: 0xe6d6b4,
  hornShade: 0xb39c72,
  metal: 0x8c97a8,
  metalDark: 0x5a6473,
  ghost: 0xc4f0e8,
  ghostShade: 0x7cc4bf,
  lemon: 0xe8d84a,
  lemonShade: 0xb39a2c,
} as const;

/** The character of each color in the rows of a hunter: the key of the forest set, and one more for each of `HUNTER_PALETTE`. */
export const HUNTER_KEY: Record<string, number> = {
  ...SPRITE_KEY,
  N: HUNTER_PALETTE.catFur,
  n: HUNTER_PALETTE.catShine,
  U: HUNTER_PALETTE.blueLight,
  M: HUNTER_PALETTE.krampusFur,
  m: HUNTER_PALETTE.krampusShade,
  A: HUNTER_PALETTE.horn,
  a: HUNTER_PALETTE.hornShade,
  X: HUNTER_PALETTE.metal,
  x: HUNTER_PALETTE.metalDark,
  V: HUNTER_PALETTE.ghost,
  v: HUNTER_PALETTE.ghostShade,
  L: HUNTER_PALETTE.lemon,
  j: HUNTER_PALETTE.lemonShade,
};

/** The ground of the winter forest, for a picture of a sprite on snow. */
export const FOREST_GROUND = { base: PALETTE.snow, speck: PALETTE.speck, drift: PALETTE.drift } as const;
