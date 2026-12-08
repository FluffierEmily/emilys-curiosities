// Placeholder shapes, drawn once into shared Pixi graphics contexts. One unit is one base pixel.
import { GraphicsContext } from 'pixi.js';
import { tuning, type Biome, type EnemyKind, type ItemId, type ObstacleKind, type Shot, type Zone } from '../game';

export const COLORS = {
  snow: 0xe4ecf3,
  speck: 0xc8d5e2,
  drift: 0xf6f9fc,
  outline: 0x2b3440,
  white: 0xffffff,
  hair: 0x16110e,
  skin: 0xd6a072,
  red: 0xd0262b,
  carrot: 0xee8a26,
  healthEmpty: 0x5a6672,
  hurt: 0xff7070,
  /** Tint of a snowman that a snowball just hit. */
  hit: 0xff9a7a,
  /** Dash charge pips. */
  dash: 0x3d8fd6,
  /** Ground shadows. */
  shadow: 0x2b3440,
  wood: 0x8a5a2b,
  gold: 0xf2c14e,
  /** The edge arrow that points at a chest off the screen. */
  arrow: 0xf2a33a,
  /** The ring of her protection after a revive. */
  shield: 0x8fd3ff,
  /** The Ricky & Blue blast: orange, like both cats. */
  blast: 0xf28c28,
  /** The banner behind an item's name. */
  banner: 0x2b3440,
  ginger: 0xa0622d,
  elf: 0x2e8b3a,
  /** The portal, and the edge arrow that points at it. */
  portal: 0x9b5de5,
  portalGlow: 0xd7b8ff,
  /** Warning marks: the circle of a clock and the line of a car. */
  warn: 0xe0302a,
  metal: 0x6b7480,
  copper: 0xd88a3a,
  puddle: 0x3fbfa8,
  cloud: 0xa8c040,
  car: 0x3a6fb0,
  glass: 0xbfe3f5,
  /** A nail: pale warm steel, so it reads on the grey-brown suburb. */
  nail: 0xe8d6ad,
  /** A denial letter: a yellow envelope, apart from the white claim forms. */
  envelope: 0xf2d04a,
  /** Terrain: the tree, the boulder, the iron of a lamppost, the stone of a fountain, and the rest. */
  pine: 0x2f6e3b,
  rock: 0x8a939c,
  iron: 0x3a4048,
  stone: 0xd9d3c7,
  crate: 0xb07a3c,
  van: 0x4f7a5a,
  brick: 0xa0523d,
  /** A trash bag: dark green, apart from the dark battery that an elf throws. */
  bag: 0x2f4a3a,
  /** A gust of hail: a storm-blue fill, darker than ice and snow, and a dark rim. */
  hailIce: 0x4a6480,
  hailRim: 0x2f4560,
} as const;

/** Looks up the drawing of `kind`, and fails loudly when a kind has none. */
export function pick<K extends string, V>(table: Record<K, V>, kind: K): V {
  const v = table[kind];
  if (v === undefined) throw new Error(`No drawing for the kind "${kind}"`);
  return v;
}

/** The name of each biome on the banner at the start of its stage. */
export const BIOME_NAMES: Record<Biome, string> = {
  forest: 'WINTER FOREST',
  lake: 'FROZEN LAKE',
  dresden: 'DRESDEN',
  suburb: 'SUBURB',
};

/** The tag under the biome's name. */
export function lapTag(lap: number): string {
  return `LAP ${lap}`;
}

/** The banner when the portal opens. */
export const PORTAL_BANNER = { title: 'PORTAL OPEN', tag: 'FIND THE ARROW' } as const;

/** Ground colors of each biome: the base, the specks, and the drifts. */
const GROUNDS: Record<Biome, { base: number; speck: number; drift: number }> = {
  forest: { base: COLORS.snow, speck: COLORS.speck, drift: COLORS.drift },
  lake: { base: 0x8db6da, speck: 0x6f9cc6, drift: 0xb3d2ec },
  dresden: { base: 0xb7b0a6, speck: 0x9a9389, drift: 0xcbc5bc },
  suburb: { base: 0x9c9385, speck: 0x837a6d, drift: 0xb1a99c },
};

/** Shapes of the item icons, each drawn in a 5 by 5 box. */
export type IconShape =
  | 'cup'
  | 'circle'
  | 'diamond'
  | 'square'
  | 'bowl'
  | 'bar'
  | 'triangle'
  | 'plus'
  | 'ring'
  | 'tall'
  | 'frame'
  | 'heart'
  | 'pair';

/**
 * One look for each item until the sprites arrive: a colour and a shape that no other item
 * shares, and a short tag for its effect on the banner. Legendary items get a gold edge.
 */
export const ITEM_ICONS: Record<ItemId, { color: number; shape: IconShape; tag: string }> = {
  // A red holiday cup.
  mocha: { color: 0xd0262b, shape: 'cup', tag: '+SPEED' },
  mate: { color: 0x2e7d32, shape: 'circle', tag: '+SPEED' },
  sprouts: { color: 0x9ccc3c, shape: 'diamond', tag: '+HEALTH' },
  merci: { color: 0x7b3fa0, shape: 'square', tag: '+DAMAGE' },
  salad: { color: 0xf5d327, shape: 'bowl', tag: '+FIRE RATE' },
  weights: { color: 0x7d8790, shape: 'bar', tag: '+KNOCKBACK' },
  matcha: { color: 0x26a69a, shape: 'triangle', tag: '+DASH' },
  kaiserschmarrn: { color: 0xd9a066, shape: 'plus', tag: '+DAMAGE' },
  moro: { color: 0x5d4037, shape: 'ring', tag: '+FIRE RATE' },
  tostones: { color: 0x4fc3f7, shape: 'tall', tag: '+PIERCE' },
  pjs: { color: 0xd81b60, shape: 'frame', tag: '+REGEN' },
  necklace: { color: 0xff8fc0, shape: 'heart', tag: '+REVIVE' },
  // Two orange cats.
  rickyBlue: { color: 0xf28c28, shape: 'pair', tag: 'CURL BLAST' },
};

/** Side of one ground pattern tile. */
export const GROUND_TILE = 48;

/**
 * Joystick overlays: centre in from the safe side and bottom edges, and radii, in base pixels.
 * The move stick sits bottom-left and the aim stick mirrors it bottom-right.
 */
export const STICK = { side: 28, bottom: 30, base: 16, knob: 7 } as const;

/** The curl button: radius, and the extra reach of its touch area, in base pixels. */
export const CURL_BUTTON = { radius: 9, reach: 4 } as const;

/** Her, facing right, centred on her body. The scarf tail trails to the left. */
export function playerContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 5, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  // Suit with a dark edge so white reads on snow, and the red shirt at the collar.
  c.rect(-4, -2, 8, 5).fill(COLORS.outline);
  c.rect(-3, -2, 6, 5).fill(COLORS.white);
  c.rect(-1, -2, 2, 2).fill(COLORS.red);
  // Legs and shoes.
  c.rect(-3, 3, 2, 1).fill(COLORS.white);
  c.rect(1, 3, 2, 1).fill(COLORS.white);
  c.rect(-3, 4, 2, 1).fill(COLORS.hair);
  c.rect(1, 4, 2, 1).fill(COLORS.hair);
  // Head: straight black hair around a face.
  c.rect(-3, -9, 6, 3).fill(COLORS.hair);
  c.rect(-3, -6, 1, 2).fill(COLORS.hair);
  c.rect(-2, -7, 4, 3).fill(COLORS.skin);
  c.rect(-1, -6, 1, 1).fill(COLORS.hair);
  c.rect(1, -6, 1, 1).fill(COLORS.hair);
  // Red scarf, with its tail trailing behind.
  c.rect(-3, -4, 6, 2).fill(COLORS.red);
  c.rect(-5, -3, 2, 1).fill(COLORS.red);
  c.rect(-6, -2, 2, 1).fill(COLORS.red);
  return c;
}

/** Her curled up into a ball, the scarf wrapped round. */
export function curledContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 6, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  c.circle(0, 0, 5).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.rect(-3, -5, 6, 3).fill(COLORS.hair);
  c.rect(-4, -1, 8, 2).fill(COLORS.red);
  c.rect(-6, 0, 2, 1).fill(COLORS.red);
  return c;
}

/** A snowman facing right: two balls, coal eyes, a carrot nose. */
export function snowmanContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 6, 6, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  c.circle(0, 2, 4.5).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.circle(0, -4, 3).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.rect(-1, -5, 1, 1).fill(COLORS.hair);
  c.rect(1, -5, 1, 1).fill(COLORS.hair);
  c.rect(1, -4, 3, 1).fill(COLORS.carrot);
  c.rect(0, 1, 1, 1).fill(COLORS.hair);
  c.rect(0, 3, 1, 1).fill(COLORS.hair);
  return c;
}

/** A snowball with a thick dark rim and a ground shadow, so it reads on snow. */
export function snowballContext(radius: number): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, radius + 2, radius, 1)
    .fill({ color: COLORS.shadow, alpha: 0.25 })
    .circle(0, 0, radius + 1)
    .fill(COLORS.outline)
    .circle(0, 0, radius - 0.5)
    .fill(COLORS.white);
}

/** A gingerbread facing right: smaller than a snowman, brown, with white icing. */
export function gingerbreadContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 4, 1).fill({ color: COLORS.outline, alpha: 0.15 });
  // Arms and legs, then the body and the head.
  c.rect(-5, -1, 10, 2).rect(-3, 2, 2, 3).rect(1, 2, 2, 3).fill(COLORS.ginger).stroke({ width: 1, color: COLORS.outline });
  c.rect(-2, -2, 4, 5).fill(COLORS.ginger);
  c.circle(0, -4, 2.5).fill(COLORS.ginger).stroke({ width: 1, color: COLORS.outline });
  c.rect(0, -5, 1, 1).rect(2, -5, 1, 1).fill(COLORS.hair);
  // Icing buttons and cuffs.
  c.rect(0, -1, 1, 1).rect(0, 1, 1, 1).rect(-5, -1, 1, 2).rect(4, -1, 1, 2).fill(COLORS.white);
  return c;
}

/** An elf facing right: a green coat and a red pointed hat with a white bobble. */
export function elfContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 6, 5, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  c.rect(-3, -1, 6, 6).fill(COLORS.elf).stroke({ width: 1, color: COLORS.outline });
  c.rect(-3, 2, 6, 1).fill(COLORS.hair);
  c.rect(-2, -4, 4, 3).fill(COLORS.skin);
  c.rect(1, -3, 1, 1).fill(COLORS.hair);
  c.poly([-3, -4, 3, -4, -1, -10]).fill(COLORS.red).stroke({ width: 1, color: COLORS.outline });
  c.rect(-3, -11, 2, 2).fill(COLORS.white);
  return c;
}

/** A claim form: a small white sheet with lines of print and a red box to tick. */
export function formContext(): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, 5, 3, 1)
    .fill({ color: COLORS.outline, alpha: 0.15 })
    .rect(-3, -4, 6, 7)
    .fill(COLORS.white)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-2, -3, 4, 1)
    .rect(-2, -1, 3, 1)
    .fill(COLORS.metal)
    .rect(-2, 1, 1, 1)
    .fill(COLORS.red);
}

/** One drawing for each enemy kind. */
export const ENEMY_DRAWINGS: Record<EnemyKind, () => GraphicsContext> = {
  snowman: snowmanContext,
  gingerbread: gingerbreadContext,
  elf: elfContext,
  form: formContext,
};

/** One drawing for each kind of shot, about 5 units across. */
export const SHOT_DRAWINGS: Record<Shot['kind'], () => GraphicsContext> = {
  // A red bauble with a gold cap.
  ornament: () =>
    new GraphicsContext()
      .circle(0, 0, 2.5)
      .fill(COLORS.red)
      .stroke({ width: 1, color: COLORS.outline })
      .rect(-1, -4, 2, 1)
      .fill(COLORS.gold),
  // A brown board with a white sheet and a metal clip.
  clipboard: () =>
    new GraphicsContext()
      .rect(-2, -3, 4, 6)
      .fill(COLORS.wood)
      .stroke({ width: 1, color: COLORS.outline })
      .rect(-1, -1, 2, 3)
      .fill(COLORS.white)
      .rect(-1, -3, 2, 1)
      .fill(COLORS.metal),
  // A yellow envelope with its flap and a red seal.
  letter: () =>
    new GraphicsContext()
      .rect(-3, -2, 6, 4)
      .fill(COLORS.envelope)
      .stroke({ width: 1, color: COLORS.outline })
      .poly([-3, -2, 0, 0, 3, -2], false)
      .stroke({ width: 1, color: COLORS.wood })
      .rect(-1, 0, 2, 1)
      .fill(COLORS.red),
  // A dark cell with a copper end.
  battery: () =>
    new GraphicsContext()
      .rect(-2, -3, 4, 6)
      .fill(COLORS.outline)
      .rect(-2, -3, 4, 2)
      .fill(COLORS.copper)
      .rect(-1, -4, 2, 1)
      .fill(COLORS.metal),
};

/**
 * The shadow of hail that is about to fall: a dark ground shadow with a darker core and no
 * rim, so it reads as something overhead and not as the red circle of a clock.
 */
export function hailShadowContext(radius: number): GraphicsContext {
  const r = Math.round(radius);
  return new GraphicsContext()
    .circle(0, 0, r)
    .fill({ color: COLORS.shadow, alpha: 0.2 })
    .circle(0, 0, Math.max(1, Math.round(r * 0.6)))
    .fill({ color: COLORS.shadow, alpha: 0.18 });
}

/**
 * A gust of hail: a storm-blue circle with a dark rim, full of white hailstones with dark
 * edges and a short dark streak above each, the trail of its fall. `frame` 0 or 1 shifts the
 * stones down, so two contexts in turn make them fall.
 */
export function hailGustContext(radius: number, frame = 0): GraphicsContext {
  const r = Math.round(radius);
  const c = new GraphicsContext()
    .circle(0, 0, r)
    .fill({ color: COLORS.hailIce, alpha: 0.45 })
    .circle(0, 0, r)
    .stroke({ width: 1, color: COLORS.hailRim, alpha: 0.9 });
  // Stones spread evenly over the circle on a golden-angle spiral, so every size looks alike.
  const n = Math.max(3, Math.round((r * r) / 30));
  const stones: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = k * 2.39996;
    const d = (r - 3) * Math.sqrt((k + 0.5) / n);
    const x = Math.round(Math.cos(a) * d);
    const y = Math.round(Math.sin(a) * d) + ((k + frame) % 2) * 2 - 1;
    if (x * x + (y - 4) * (y - 4) < (r - 2) * (r - 2) && x * x + y * y < (r - 2) * (r - 2)) stones.push([x, y]);
  }
  for (const [x, y] of stones) c.rect(x, y - 4, 1, 3);
  c.fill({ color: COLORS.outline, alpha: 0.35 });
  for (const [x, y] of stones) c.rect(x - 1, y - 1, 3, 3);
  c.fill(COLORS.outline);
  for (const [x, y] of stones) c.rect(x, y, 1, 1);
  c.fill(COLORS.white);
  return c;
}

/**
 * A patch of snow on the ice of the lake: near-white snow with specks, on a dark blue rim
 * where it meets the ice, so grip and slide are apart at a glance.
 */
export function snowPatchContext(radius: number): GraphicsContext {
  const r = Math.round(radius);
  const c = new GraphicsContext()
    .circle(0, 0, r + 1)
    .fill({ color: 0x4f7fae, alpha: 0.55 })
    .circle(0, 0, r)
    .fill(COLORS.snow);
  for (let k = 0; k < Math.round(r / 3); k++) {
    const a = k * 2.39996;
    const d = (r - 4) * Math.sqrt((k + 0.5) / Math.round(r / 3));
    c.rect(Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d), k % 2 === 0 ? 2 : 1, 1);
  }
  c.fill(COLORS.speck);
  return c;
}

/** Rectangles as [x, y, w, h], filled with `color` inside a dark one-unit outline. */
function solid(c: GraphicsContext, rects: [number, number, number, number][], color: number): GraphicsContext {
  for (const [x, y, w, h] of rects) c.rect(x - 1, y - 1, w + 2, h + 2);
  c.fill(COLORS.outline);
  for (const [x, y, w, h] of rects) c.rect(x, y, w, h);
  return c.fill(color);
}

/** The soft shadow on the ground under a base of `radius`. */
function baseShadow(radius: number): GraphicsContext {
  return new GraphicsContext().ellipse(0, 0, radius + 1, Math.ceil(radius / 2)).fill({ color: COLORS.shadow, alpha: 0.2 });
}

/**
 * A snowy Christmas tree, its trunk on the base: three green tiers with snow on their tops,
 * red baubles, and a gold star, 26 units tall and 16 wide.
 */
export function treeContext(): GraphicsContext {
  const c = baseShadow(tuning.TALL_RADIUS);
  solid(c, [[-1, -5, 2, 5]], COLORS.wood);
  const tiers: [number, number][] = [
    [-7, 7],
    [-9, 6],
    [-11, 5],
    [-13, 6],
    [-15, 5],
    [-17, 4],
    [-19, 4],
    [-21, 3],
    [-23, 2],
  ];
  solid(
    c,
    tiers.map(([y, hw]) => [-hw, y, 2 * hw, 2]),
    COLORS.pine,
  );
  c.rect(-5, -11, 4, 1).rect(1, -11, 3, 1).rect(-4, -17, 3, 1).rect(1, -17, 3, 1).rect(-2, -23, 4, 1).fill(COLORS.white);
  c.rect(-4, -7, 1, 1).rect(3, -9, 1, 1).rect(-2, -14, 1, 1).rect(2, -13, 1, 1).rect(0, -19, 1, 1).fill(COLORS.red);
  return c.rect(-1, -26, 2, 2).fill(COLORS.gold);
}

/** A grey boulder under a cap of snow, low and wide on its base, with one crack and a tuft of moss. */
export function boulderContext(): GraphicsContext {
  const c = baseShadow(tuning.LOW_RADIUS);
  solid(
    c,
    [
      [-9, -6, 18, 6],
      [-7, -9, 14, 3],
      [-4, -11, 8, 2],
    ],
    COLORS.rock,
  );
  c.rect(-7, -9, 14, 1).rect(-4, -11, 8, 2).fill(COLORS.white);
  // One crack that runs down, not two marks side by side: those read as eyes.
  c.rect(2, -6, 1, 2).rect(3, -4, 1, 2).rect(2, -2, 1, 1).fill(COLORS.outline);
  return c.rect(-8, -2, 3, 1).rect(-7, -3, 1, 1).fill(COLORS.elf);
}

/** A fallen branch: a brown stick with a twig and a green sprig, low on the ground. */
export function branchContext(): GraphicsContext {
  const c = baseShadow(tuning.BRANCH_RADIUS);
  solid(
    c,
    [
      [-5, -3, 10, 2],
      [1, -5, 1, 2],
      [-3, -4, 1, 1],
    ],
    COLORS.wood,
  );
  return c.rect(2, -6, 2, 1).rect(-4, -5, 1, 1).fill(COLORS.elf).rect(-4, -3, 3, 1).fill(COLORS.white);
}

/**
 * A Dresden lamppost: a dark iron pole on a foot, a wreath half way up, and a lit lantern
 * with a warm glow at the top, 26 units tall.
 */
export function lamppostContext(): GraphicsContext {
  const c = baseShadow(tuning.TALL_RADIUS).circle(0, -21, 7).fill({ color: COLORS.gold, alpha: 0.3 });
  solid(
    c,
    [
      [-3, -3, 6, 3],
      [-1, -19, 2, 16],
      [-4, -23, 8, 4],
      [-2, -25, 4, 2],
    ],
    COLORS.iron,
  );
  c.rect(-3, -22, 6, 2).fill(COLORS.gold);
  solid(c, [[-2, -14, 4, 3]], COLORS.elf);
  return c.rect(-1, -13, 2, 1).fill(COLORS.red);
}

/** A stone fountain, frozen over for the winter: a wide basin and a short centre column. */
export function fountainContext(): GraphicsContext {
  const c = baseShadow(tuning.LOW_RADIUS);
  solid(
    c,
    [
      [-9, -6, 18, 6],
      [-1, -12, 2, 5],
      [-3, -13, 6, 1],
    ],
    COLORS.stone,
  );
  c.rect(-8, -6, 16, 2).fill(COLORS.glass);
  c.rect(-1, -12, 2, 5).fill(COLORS.stone);
  return c.rect(-7, -2, 14, 1).rect(-3, -11, 1, 2).fill({ color: COLORS.outline, alpha: 0.35 });
}

/** A wooden market crate with dark slats and apples on top. */
export function crateContext(): GraphicsContext {
  const c = baseShadow(tuning.BRANCH_RADIUS);
  solid(c, [[-4, -7, 8, 7]], COLORS.crate);
  c.rect(-4, -5, 8, 1).rect(-4, -2, 8, 1).fill(COLORS.wood);
  return c.rect(-3, -9, 2, 1).rect(1, -9, 2, 1).fill(COLORS.red);
}

/**
 * A parked van seen nose-on under a load of snow: a tall green box with a windscreen,
 * headlights, a bumper, and wheels, 24 units tall and 16 wide.
 */
export function parkedCarContext(): GraphicsContext {
  const c = baseShadow(7);
  solid(
    c,
    [
      [-7, -14, 14, 12],
      [-6, -22, 12, 8],
    ],
    COLORS.van,
  );
  c.rect(-6, -24, 12, 2).fill(COLORS.white);
  c.rect(-5, -20, 10, 5).fill(COLORS.glass);
  c.rect(-6, -10, 2, 2).rect(4, -10, 2, 2).fill(COLORS.gold);
  c.rect(-2, -9, 4, 1).fill(COLORS.outline);
  c.rect(-7, -4, 14, 2).fill(COLORS.metal);
  return c.rect(-6, -2, 3, 2).rect(3, -2, 3, 2).fill(COLORS.hair);
}

/** A mailbox on a wide brick pillar, its red flag up, snow on its lid. */
export function mailboxContext(): GraphicsContext {
  const c = baseShadow(tuning.LOW_RADIUS);
  solid(c, [[-8, -6, 16, 6]], COLORS.brick);
  c.rect(-8, -3, 16, 1).fill({ color: COLORS.outline, alpha: 0.35 });
  solid(c, [[-4, -12, 8, 5]], COLORS.iron);
  c.rect(-4, -13, 8, 1).fill(COLORS.white);
  return c.rect(4, -15, 1, 5).rect(5, -15, 2, 2).fill(COLORS.red);
}

/** A dark green trash bag, tied at the top. */
export function trashBagContext(): GraphicsContext {
  const c = baseShadow(tuning.BRANCH_RADIUS);
  solid(
    c,
    [
      [-4, -6, 8, 6],
      [-3, -7, 6, 1],
      [-1, -9, 2, 2],
    ],
    COLORS.bag,
  );
  c.rect(-2, -5, 1, 3).fill(COLORS.healthEmpty);
  return c.rect(-2, -10, 1, 1).rect(1, -10, 1, 1).fill(COLORS.healthEmpty);
}

/** The drawing of each obstacle kind in each biome. Each stands on the centre of its base. */
export const OBSTACLE_DRAWINGS: Record<Biome, Record<ObstacleKind, () => GraphicsContext>> = {
  forest: { tall: treeContext, low: boulderContext, branch: branchContext },
  lake: { tall: treeContext, low: boulderContext, branch: branchContext },
  dresden: { tall: lamppostContext, low: fountainContext, branch: crateContext },
  suburb: { tall: parkedCarContext, low: mailboxContext, branch: trashBagContext },
};

/** One drawing for each zone kind, for a zone of `radius` units. A hail zone that warns draws `hailShadowContext`. */
export const ZONE_DRAWINGS: Record<Zone['kind'], (radius: number) => GraphicsContext> = {
  hail: (r) => hailGustContext(r, 0),
  // The clock itself; its warning circle is drawn apart, while it ticks.
  clock: () =>
    new GraphicsContext()
      .circle(0, 0, 4)
      .fill(COLORS.white)
      .stroke({ width: 1, color: COLORS.outline })
      .rect(0, -3, 1, 3)
      .rect(0, 0, 2, 1)
      .fill(COLORS.outline)
      .rect(-1, -6, 3, 1)
      .fill(COLORS.red),
  // A slick of green-blue fluid.
  puddle: (r) =>
    new GraphicsContext()
      .circle(0, 0, r)
      .fill({ color: COLORS.puddle, alpha: 0.45 })
      .stroke({ width: 1, color: COLORS.puddle, alpha: 0.8 })
      .rect(-Math.round(r / 3), -Math.round(r / 3), 4, 1)
      .fill({ color: COLORS.white, alpha: 0.6 }),
  // A sickly yellow-green haze with a few puffs.
  cloud: (r) => {
    const c = new GraphicsContext().circle(0, 0, r).fill({ color: COLORS.cloud, alpha: 0.3 });
    const p = Math.round(r / 2);
    c.circle(-p, 0, p).circle(p, -1, p).circle(0, -p + 2, p).fill({ color: COLORS.cloud, alpha: 0.3 });
    return c;
  },
  // A pale nail with a dark outline lying on the ground, its point to the right.
  nail: () =>
    new GraphicsContext()
      .rect(-3, -3, 3, 6)
      .rect(-2, -2, 6, 4)
      .rect(4, -1, 1, 3)
      .fill(COLORS.outline)
      .rect(-2, -2, 1, 4)
      .rect(-1, -1, 4, 2)
      .rect(3, 0, 1, 1)
      .fill(COLORS.nail),
};

/** A car facing right, about twice its radius long: a blue body, windows, and wheels. */
export function carContext(radius: number): GraphicsContext {
  const r = Math.round(radius);
  return new GraphicsContext()
    .ellipse(0, Math.round(r / 2) + 2, r + 1, 2)
    .fill({ color: COLORS.shadow, alpha: 0.2 })
    .rect(-r - 1, -3, 2 * r + 2, 6)
    .fill(COLORS.car)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-Math.round(r / 2), -7, r, 4)
    .fill(COLORS.car)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-Math.round(r / 2) + 1, -6, r - 2, 3)
    .fill(COLORS.glass)
    .rect(-r + 1, 2, 4, 3)
    .rect(r - 5, 2, 4, 3)
    .fill(COLORS.hair)
    .rect(r, -2, 1, 2)
    .fill(COLORS.gold);
}

/** The portal on the ground: a purple ring round a pale glow. */
export function portalContext(radius: number): GraphicsContext {
  const r = Math.round(radius);
  return new GraphicsContext()
    .circle(0, 0, r)
    .fill({ color: COLORS.portalGlow, alpha: 0.6 })
    .circle(0, 0, r)
    .stroke({ width: 2, color: COLORS.portal })
    .circle(0, 0, Math.max(1, r - 4))
    .stroke({ width: 1, color: COLORS.portal, alpha: 0.6 });
}

/**
 * The ground pattern of `biome`, big enough to cover the largest view in either orientation
 * when shifted up to one tile left and up. Tile-local positions repeat every `GROUND_TILE`.
 */
export function groundContext(biome: Biome): GraphicsContext {
  const colors = pick(GROUNDS, biome);
  const specks: [number, number, number][] = [
    [5, 7, 2],
    [31, 12, 1],
    [19, 29, 1],
    [41, 38, 2],
    [10, 43, 1],
  ];
  const drifts: [number, number][] = [
    [24, 4],
    [3, 24],
  ];
  const c = new GraphicsContext();
  const side = Math.max(tuning.MAX_VIEW_LONG, tuning.MAX_VIEW_SHORT) + GROUND_TILE;
  const eachTile = (draw: (tx: number, ty: number) => void) => {
    for (let ty = 0; ty < side; ty += GROUND_TILE) {
      for (let tx = 0; tx < side; tx += GROUND_TILE) draw(tx, ty);
    }
  };
  c.rect(0, 0, side, side).fill(colors.base);
  eachTile((tx, ty) => {
    for (const [x, y, w] of specks) c.rect(tx + x, ty + y, w, 1);
  });
  c.fill(colors.speck);
  eachTile((tx, ty) => {
    for (const [x, y] of drifts) c.rect(tx + x, ty + y, 4, 1).rect(tx + x + 1, ty + y - 1, 2, 1);
  });
  c.fill(colors.drift);
  return c;
}

/**
 * A chest, centred on its body: a wrapped Christmas present. A red box under a wider lid,
 * a gold ribbon down the front and across the box, and a bow with two loops on top.
 */
export function chestContext(): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, 6, 8, 2)
    .fill({ color: COLORS.shadow, alpha: 0.15 })
    .rect(-6, -2, 12, 7)
    .fill(COLORS.red)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-5, 1, 10, 1)
    .fill(COLORS.gold)
    .rect(-7, -5, 14, 3)
    .fill(COLORS.red)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-1, -5, 2, 10)
    .fill(COLORS.gold)
    .rect(-5, -9, 4, 3)
    .rect(1, -9, 4, 3)
    .fill(COLORS.gold)
    .stroke({ width: 1, color: COLORS.outline })
    .rect(-1, -8, 2, 3)
    .fill(COLORS.gold)
    .stroke({ width: 1, color: COLORS.outline });
}

/** A healing treat: a small red and white candy. */
export function treatContext(): GraphicsContext {
  return new GraphicsContext()
    .circle(0, 0, tuning.TREAT_RADIUS)
    .fill(COLORS.white)
    .stroke({ width: 1, color: COLORS.red })
    .circle(0, 0, 1.5)
    .fill(COLORS.red);
}

/** The edge arrow, pointing along +x with its tip at the origin. */
export function arrowContext(color: number = COLORS.arrow): GraphicsContext {
  return new GraphicsContext()
    .poly([0, 0, -7, -5, -5, 0, -7, 5])
    .fill(color)
    .stroke({ width: 1, color: COLORS.outline });
}

export function stickBaseContext(): GraphicsContext {
  return new GraphicsContext()
    .circle(0, 0, STICK.base)
    .fill({ color: COLORS.outline, alpha: 0.15 })
    .stroke({ width: 1, color: COLORS.outline, alpha: 0.4 });
}

/** The faint ring under the place where a joystick thumb went down. */
export function stickRingContext(): GraphicsContext {
  return new GraphicsContext().circle(0, 0, STICK.knob + 3).stroke({ width: 1, color: COLORS.outline, alpha: 0.3 });
}

export function stickKnobContext(): GraphicsContext {
  return new GraphicsContext()
    .circle(0, 0, STICK.knob)
    .fill({ color: COLORS.white, alpha: 0.85 })
    .stroke({ width: 1, color: COLORS.outline, alpha: 0.6 });
}
