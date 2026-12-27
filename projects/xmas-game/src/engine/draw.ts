// Shapes, sprites and buildings, drawn once into shared Pixi graphics contexts. One unit is one base pixel.
import { GraphicsContext } from 'pixi.js';
import { BUILDING_ART } from '../art/buildings/index';
import { artRects, type ArtRect, type PixelArt } from '../art/canvas';
import { spriteRuns, type Sprite, type SpriteRun } from '../art/sprite';
import { SPRITES } from '../art/sprites/index';
import {
  LEVEL_SIZE,
  blobPoints,
  inShape,
  shapeBounds,
  tuning,
  type Biome,
  type EnemyKind,
  type ExpandedLevel,
  type GroundKind,
  type ItemId,
  type Obstacle,
  type ObstacleKind,
  type PartKind,
  type Shape,
  type Shot,
  type Tier,
  type Zone,
} from '../game';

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
  /** The pause button. */
  banner: 0x2b3440,
  /** Behind the text of a banner and of the countdown: nearly black, so that white and gold stand out. */
  bannerDark: 0x141b26,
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
  sandyHook: 'SANDY HOOK',
  suburb: 'SUBURB',
};

/** The tag under the biome's name. */
export function lapTag(lap: number): string {
  return `LAP ${lap}`;
}

/** The banner when the portal opens. */
export const PORTAL_BANNER = { title: 'PORTAL OPEN', tag: 'FIND THE ARROW' } as const;

/** The edge of the banner of an item, by its tier. */
export const TIER_COLORS: Record<Tier, number> = { common: 0xb8c8dc, rare: 0x3d8fd6, legendary: 0xf2c14e };

/** A short tag for the effect of each item, on its banner. */
export const ITEM_TAGS: Record<ItemId, string> = {
  mocha: '+SPEED',
  mate: '+SPEED',
  sprouts: '+HEALTH',
  merci: '+DAMAGE',
  salad: '+FIRE RATE',
  weights: '+KNOCKBACK',
  matcha: '+DASH',
  kaiserschmarrn: '+DAMAGE',
  moro: '+FIRE RATE',
  tostones: '+PIERCE',
  pjs: '+REGEN',
  airFryer: '+BURN',
  razor: '+BLEED',
  lintRoller: '+SNOWBALL',
  necklace: '+REVIVE',
  rickyBlue: 'CURL BLAST',
};

/**
 * Joystick overlays: centre in from the safe side and bottom edges, and radii, in base pixels.
 * The move stick sits bottom-left and the aim stick mirrors it bottom-right.
 */
export const STICK = { side: 28, bottom: 30, base: 16, knob: 7 } as const;

/** The curl button: radius, and the extra reach of its touch area, in base pixels. */
export const CURL_BUTTON = { radius: 9, reach: 4 } as const;

/**
 * Draws `sprite` into `c`, one unit for each pixel, with its anchor pixel at the origin: one
 * rectangle for each run, and one fill for each color.
 */
export function spriteContext(sprite: Sprite, c = new GraphicsContext()): GraphicsContext {
  const byColor = new Map<number, SpriteRun[]>();
  for (const run of spriteRuns(sprite)) {
    const runs = byColor.get(run.color);
    if (runs) runs.push(run);
    else byColor.set(run.color, [run]);
  }
  for (const [color, runs] of byColor) {
    for (const r of runs) c.rect(r.x - sprite.anchorX, r.y - sprite.anchorY, r.width, 1);
    c.fill(color);
  }
  return c;
}

/** Draws a picture with its upper left corner at (left, top), over what `c` holds: one fill for each color. */
function artContext(art: PixelArt, left: number, top: number, c = new GraphicsContext()): GraphicsContext {
  const byColor = new Map<number, ArtRect[]>();
  for (const rect of artRects(art)) {
    const rects = byColor.get(rect.color);
    if (rects) rects.push(rect);
    else byColor.set(rect.color, [rect]);
  }
  for (const [color, rects] of byColor) {
    for (const r of rects) c.rect(left + r.x, top + r.y, r.width, r.height);
    c.fill(color);
  }
  return c;
}

/** A soft shadow under the lowest row of `sprite`, `radius` units to each side. */
function spriteShadow(sprite: Sprite, radius: number): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, sprite.rows.length - sprite.anchorY, radius, 1.5)
    .fill({ color: COLORS.shadow, alpha: 0.15 });
}

/**
 * Within this much of straight up or down, as the sideways share of her way, she keeps the
 * side on which she last curled up, so a thumb that wobbles on the stick does not flip her.
 */
export const FACE_TURN = 0.35;

/** Her drawings go round in this many steps of 30 degrees. */
const TURNS = 12;
/** How far past the middle between two drawings she turns before the next one shows, as a share of a step. */
const TURN_HOLD = 0.15;

/**
 * The drawing of `PLAYER_TURNS` for the way that she faces: 0 right, 3 down, 6 left, 9 up. Near
 * the middle between two drawings the `last` one stays, so a thumb that wobbles does not make
 * her flicker.
 */
export function turnOf(last: number, facingX: number, facingY: number): number {
  const at = (Math.atan2(facingY, facingX) / (2 * Math.PI)) * TURNS;
  if (last >= 0) {
    const off = Math.abs(at - last) % TURNS;
    if (Math.min(off, TURNS - off) <= 0.5 + TURN_HOLD) return last;
  }
  return (Math.round(at) + TURNS) % TURNS;
}

/** The next drawing on the short way round from one drawing to another. */
export function turnStep(from: number, to: number): number {
  const ahead = (to - from + TURNS) % TURNS;
  if (ahead === 0) return from;
  return (from + (ahead <= TURNS / 2 ? 1 : TURNS - 1)) % TURNS;
}

/** Her in one of her 12 turns, centred on her body. */
export function playerContext(sprite: Sprite): GraphicsContext {
  return spriteContext(sprite, spriteShadow(sprite, 5));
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

/** A snowman facing right, its carrot nose pointing the way it goes. */
export function snowmanContext(): GraphicsContext {
  const sprite = pick(SPRITES, 'snowman');
  return spriteContext(sprite, spriteShadow(sprite, 6));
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

/** The wolf in one of its poses, facing right. */
function wolfContext(pose: string, warns = false): GraphicsContext {
  const drawn = pick(SPRITES, pose);
  const sprite = warns ? { ...drawn, palette: warnPalette(drawn.palette) } : drawn;
  return spriteContext(sprite, spriteShadow(sprite, 10));
}

/** The colors of a sprite, all but its dark ones much redder and lighter: a tint only darkens. */
function warnPalette(palette: Sprite['palette']): Sprite['palette'] {
  const mixed = { ...palette };
  for (const [key, color] of Object.entries(palette)) {
    if (color === COLORS.outline) continue;
    const mix = (shift: number) => {
      const from = (color >> shift) & 0xff;
      return Math.round(from + (((WARN_LIGHT >> shift) & 0xff) - from) * 0.65) << shift;
    };
    mixed[key] = mix(16) | mix(8) | mix(0);
  }
  return mixed;
}
const WARN_LIGHT = 0xff5a4a;

/** One drawing for each pose of the wolf. The two of its run take turns. */
export const WOLF_DRAWINGS = {
  runA: () => wolfContext('wolfRunA'),
  runB: () => wolfContext('wolfRunB'),
  ready: () => wolfContext('wolfReady'),
  /** The other half of the blink before the leap. */
  warns: () => wolfContext('wolfReady', true),
  leap: () => wolfContext('wolfLeap'),
  rest: () => wolfContext('wolfRest'),
};

/** The dagger elf in one of its poses, facing right. */
function daggerElfContext(pose: string): GraphicsContext {
  const sprite = pick(SPRITES, pose);
  return spriteContext(sprite, new GraphicsContext().ellipse(0, 6, 6, 1.5).fill({ color: COLORS.shadow, alpha: 0.15 }));
}

/** One drawing for each pose of the dagger elf. The two of its run take turns. */
export const DAGGER_ELF_DRAWINGS = {
  runA: () => daggerElfContext('daggerElfRunA'),
  runB: () => daggerElfContext('daggerElfRunB'),
  ready: () => daggerElfContext('daggerElfReady'),
  stab: () => daggerElfContext('daggerElfStab'),
  rest: () => daggerElfContext('daggerElfRest'),
};

/** The deer in one of its poses, facing right. */
function deerContext(pose: string): GraphicsContext {
  const sprite = pick(SPRITES, pose);
  return spriteContext(sprite, new GraphicsContext().ellipse(-1, 6, 9, 1.5).fill({ color: COLORS.shadow, alpha: 0.15 }));
}

/** One drawing for each pose of the deer. The two of its run take turns. */
export const DEER_DRAWINGS = {
  stand: () => deerContext('deerStand'),
  graze: () => deerContext('deerGraze'),
  runA: () => deerContext('deerRunA'),
  runB: () => deerContext('deerRunB'),
};

/** One drawing for each enemy kind. */
export const ENEMY_DRAWINGS: Record<EnemyKind, () => GraphicsContext> = {
  snowman: snowmanContext,
  gingerbread: gingerbreadContext,
  elf: elfContext,
  form: formContext,
  wolf: WOLF_DRAWINGS.runA,
  daggerElf: DAGGER_ELF_DRAWINGS.runA,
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
 * The shadow of hail that is about to fall: a dark ground shadow with a darker core and a dark
 * blue rim, the rim of the gust to come. It shows how far the gust reaches, and it is not the
 * red circle of a clock.
 */
export function hailShadowContext(radius: number): GraphicsContext {
  const r = Math.round(radius);
  return new GraphicsContext()
    .circle(0, 0, r)
    .fill({ color: COLORS.shadow, alpha: 0.3 })
    .stroke({ width: 1, color: COLORS.hailRim, alpha: 0.8 })
    .circle(0, 0, Math.max(1, Math.round(r * 0.6)))
    .fill({ color: COLORS.shadow, alpha: 0.25 });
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

/** The tree of the winter forest, the foot of its trunk on the base, 26 units tall and 19 wide. */
export function treeContext(): GraphicsContext {
  return spriteContext(pick(SPRITES, 'tree'), baseShadow(tuning.TALL_RADIUS));
}

/**
 * The tree of the frozen lake, its trunk on the base: three green tiers with snow on their
 * tops, red baubles, and a gold star, 26 units tall and 16 wide.
 */
export function lakeTreeContext(): GraphicsContext {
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

/** The wild needle tree of Sandy Hook, the foot of its trunk on the base, 27 units tall and 19 wide. */
export function needleTreeContext(): GraphicsContext {
  return spriteContext(pick(SPRITES, 'needleTree'), baseShadow(tuning.TALL_RADIUS));
}

/** Driftwood: a pale, bare piece of a tree that the sea has washed smooth, with two stumps of twigs. */
export function driftwoodContext(): GraphicsContext {
  const c = baseShadow(tuning.BRANCH_RADIUS);
  solid(
    c,
    [
      [-6, -3, 11, 2],
      [-3, -5, 1, 2],
      [3, -6, 1, 3],
      [5, -4, 1, 1],
    ],
    0xb5a690,
  );
  return c.rect(-6, -3, 9, 1).fill(0xd8ccb8).rect(-1, -2, 4, 1).fill(0x8f8069);
}

/** The drawing of each obstacle kind in each biome. Each stands on the centre of its base. */
export const OBSTACLE_DRAWINGS: Record<Biome, Record<ObstacleKind, () => GraphicsContext>> = {
  forest: { tall: treeContext, low: boulderContext, branch: branchContext },
  lake: { tall: lakeTreeContext, low: boulderContext, branch: branchContext },
  dresden: { tall: lamppostContext, low: fountainContext, branch: crateContext },
  sandyHook: { tall: needleTreeContext, low: boulderContext, branch: driftwoodContext },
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

/** The flat color of each ground kind, as in the map pictures of `process/levels`. */
export const GROUND_COLORS: Record<GroundKind, number> = {
  snow: 0xeef3f6,
  path: 0xd6cdbd,
  road: 0x5a5d63,
  square: 0xcfc6b8,
  ice: 0xcde6f6,
  wood: 0x9a6a3e,
  stone: 0x8e959c,
  grass: 0x9fbf7f,
  parking: 0x7a7d82,
  water: 0x5f9bd0,
  shallow: 0xa6d3dc,
  sand: 0xe6d3a3,
  cobble: 0xa8a092,
  tram: 0xe4e2dc,
  thinIce: 0x8aa6b8,
  lawn: 0x8fa68a,
};
const RAIL_COLOR = 0x2c2f35;
const CENTRE_LINE_COLOR = 0xf2e7a0;
const STALL_RED = 0xc8383a;
const STALL_WHITE = 0xf6f2ea;
/** Dash and gap of a road's centre line, units. */
const DASH = 12;

/** A flat list of x, y moved by (ox, oy). */
function shifted(points: number[], ox: number, oy: number): number[] {
  return points.map((v, i) => v + (i % 2 === 0 ? ox : oy));
}

/** Adds one ground area, shifted by (ox, oy), to the context. */
function groundShape(c: GraphicsContext, s: Shape, kind: GroundKind, ox: number, oy: number): void {
  const color = GROUND_COLORS[kind];
  if (s.type === 'rect') {
    c.rect(s.left + ox, s.top + oy, s.right - s.left, s.bottom - s.top).fill(color);
  } else if (s.type === 'circle') {
    if (s.inner > 0) c.circle(s.x + ox, s.y + oy, (s.r + s.inner) / 2).stroke({ width: s.r - s.inner, color });
    else c.circle(s.x + ox, s.y + oy, s.r).fill(color);
  } else if (s.type === 'blob') {
    c.poly(shifted(blobPoints(s, 64), ox, oy), true).fill(color);
  } else if (s.type === 'poly') {
    c.poly(shifted(s.points.flat(), ox, oy), true).fill(color);
  } else if (kind === 'tram') {
    // Two thin rails along the line, not a band.
    const off = Math.min(s.width / 2, 4);
    for (let i = 0; i + 1 < s.points.length; i++) {
      const [ax, ay] = s.points[i]!;
      const [bx, by] = s.points[i + 1]!;
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const nx = (-(by - ay) / len) * off;
      const ny = ((bx - ax) / len) * off;
      for (const side of [-1, 1]) {
        c.moveTo(ax + ox + nx * side, ay + oy + ny * side).lineTo(bx + ox + nx * side, by + oy + ny * side);
      }
    }
    c.stroke({ width: 1, color: RAIL_COLOR });
  } else {
    c.poly(s.points.flatMap(([x, y]) => [x + ox, y + oy]), false).stroke({ width: s.width, color, cap: 'round', join: 'round' });
  }
}

/** The dashed centre line of a road, shifted by (ox, oy). */
function roadLine(c: GraphicsContext, points: [number, number][], ox: number, oy: number): void {
  let d = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[i + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    for (let t = 0; t < len; ) {
      const phase = d % (2 * DASH);
      const on = phase < DASH;
      const run = Math.min(len - t, (on ? DASH : 2 * DASH) - phase);
      if (on) {
        c.moveTo(ax + ox + ((bx - ax) * t) / len, ay + oy + ((by - ay) * t) / len);
        c.lineTo(ax + ox + ((bx - ax) * (t + run)) / len, ay + oy + ((by - ay) * (t + run)) / len);
      }
      t += run;
      d += run;
    }
  }
  c.stroke({ width: 2, color: CENTRE_LINE_COLOR });
}

/** Calls `draw` with the shift of each copy of a shape that shows in the tile, round the wrap. */
function eachCopy(shape: Shape, draw: (ox: number, oy: number) => void): void {
  const [l, t, r, b] = shapeBounds(shape);
  for (let ox = -LEVEL_SIZE; ox <= LEVEL_SIZE; ox += LEVEL_SIZE) {
    for (let oy = -LEVEL_SIZE; oy <= LEVEL_SIZE; oy += LEVEL_SIZE) {
      if (r + ox < 0 || l + ox > LEVEL_SIZE || b + oy < 0 || t + oy > LEVEL_SIZE) continue;
      draw(ox, oy);
    }
  }
}

/** The blue edge of snow on the ice: the old rim of a patch (dark blue at 55%), as one solid color. */
const SNOW_EDGE = 0x88adce;

/** Adds the outline of a snow shape: its path, for a stroke of 2 that is 1 unit wide outside the fill. */
function snowPath(c: GraphicsContext, s: Shape, ox: number, oy: number): void {
  if (s.type === 'blob') c.poly(shifted(blobPoints(s, 64), ox, oy), true);
  else if (s.type === 'circle') c.circle(s.x + ox, s.y + oy, s.r);
  else if (s.type === 'rect') c.rect(s.left + ox, s.top + oy, s.right - s.left, s.bottom - s.top);
}

/**
 * All the snow of a lake as one union: first the path of every shape stroked 2 wide in the edge
 * color (1 unit shows outside), then every shape filled with snow on top. The fill of one shape covers the edge of its
 * neighbour where they overlap, so one edge is left, 1 unit wide, round the whole union.
 * Then the specks lie on the snow.
 */
function snowLayer(c: GraphicsContext, shapes: Shape[]): void {
  for (const s of shapes) eachCopy(s, (ox, oy) => snowPath(c, s, ox, oy));
  c.stroke({ width: 2, color: SNOW_EDGE, join: 'round' });
  for (const s of shapes) eachCopy(s, (ox, oy) => snowPath(c, s, ox, oy));
  c.fill(COLORS.snow);
  const specks: [number, number, number][] = [];
  for (const s of shapes) {
    if (s.type !== 'blob') continue;
    const n = Math.round(s.r / 3);
    for (let k = 0; k < n; k++) {
      const a = k * 2.39996;
      const d = s.r * 0.6 * Math.sqrt((k + 0.5) / n);
      const x = Math.round(s.x + Math.cos(a) * d);
      const y = Math.round(s.y + Math.sin(a) * d);
      if (inShape(s, x, y)) specks.push([x, y, k % 2 === 0 ? 2 : 1]);
    }
  }
  for (const [x, y, w] of specks) {
    for (let ox = -LEVEL_SIZE; ox <= LEVEL_SIZE; ox += LEVEL_SIZE) {
      for (let oy = -LEVEL_SIZE; oy <= LEVEL_SIZE; oy += LEVEL_SIZE) {
        if (x + ox >= -2 && x + ox <= LEVEL_SIZE + 2 && y + oy >= -2 && y + oy <= LEVEL_SIZE + 2) c.rect(x + ox, y + oy, w, 1);
      }
    }
  }
  c.fill(COLORS.speck);
}

/**
 * The whole tile of a level, `LEVEL_SIZE` square, drawn once: the base ground, each ground area
 * in order, and the dashed centre line of each road. A shape that reaches over an edge is drawn
 * at its 9 copies, so that it shows on the other side; the render of the texture clips them.
 */
export function groundTileContext(level: ExpandedLevel): GraphicsContext {
  const c = new GraphicsContext();
  c.rect(0, 0, LEVEL_SIZE, LEVEL_SIZE).fill(GROUND_COLORS[level.base]);
  // On the lake the snow is one union: all its areas are drawn together, once, where the first
  // of them lies in the order, with one edge round the union.
  const snowUnion = level.base === 'thinIce';
  let snowDrawn = false;
  for (const g of level.ground) {
    if (snowUnion && g.kind === 'snow') {
      if (!snowDrawn) snowLayer(c, level.ground.filter((a) => a.kind === 'snow').map((a) => a.shape));
      snowDrawn = true;
      continue;
    }
    eachCopy(g.shape, (ox, oy) => groundShape(c, g.shape, g.kind, ox, oy));
  }
  for (const road of level.roads) {
    for (let ox = -LEVEL_SIZE; ox <= LEVEL_SIZE; ox += LEVEL_SIZE) {
      for (let oy = -LEVEL_SIZE; oy <= LEVEL_SIZE; oy += LEVEL_SIZE) roadLine(c, road.points, ox, oy);
    }
  }
  return c;
}

/** The dark tone of a part's base and the light tone of its front, for each kind. */
const PART_COLORS: Record<PartKind, [number, number]> = {
  kreuzkirche: [0x7e7466, 0xd8ccb2],
  pavilion: [0x5f6a5a, 0xb9c8b0],
  water: [0x5f9bd0, 0x5f9bd0],
  cabin: [0x5b3a22, 0x9a6a44],
  woodpile: [0x6b4a2a, 0xb3865a],
  log: [0x4f3a26, 0x8d7050],
  iceHut: [0x7a3b2e, 0xc06a55],
  boat: [0x5b4632, 0x9a7c5c],
  stall: [0x7a2f2f, 0xd06a5a],
  pyramid: [0x6a4a1f, 0xd4ab52],
  townHouse: [0x6c5f55, 0xc0b09e],
  shop: [0x555a6b, 0xa2a8c0],
  fence: [0x6d5a45, 0xa89275],
  swingSet: [0x4f5f6f, 0x95a9bc],
  bench: [0x5a4632, 0x977a5c],
  frauenkirche: [0x8a7f6c, 0xe0d4b8],
  semperoper: [0x7a6f5f, 0xd0c2a8],
  zwingerGate: [0x7d6a4a, 0xd8c084],
  zwingerWall: [0x6f6455, 0xbcae94],
  colonial: [0x6a5a50, 0xbea994],
  ranch: [0x6e6654, 0xb8ae90],
  grocery: [0x4f5866, 0xa0acbc],
  gasShop: [0x5c5c5c, 0xa8a8a8],
  gasPump: [0x7a2e2e, 0xc85656],
  gasRoof: [0x8a8a8a, 0xcfcfcf],
  lighthouse: [0x8a8f96, 0xf2f0ea],
  officersHouse: [0x8a6f45, 0xd8bd86],
  battery: [0x6d6f6c, 0xb0b1aa],
};

/**
 * A part of the level, centred on its base. A kind of `BUILDING_ART` has its picture: the front
 * stands on the lower edge of the base, and the roof lies `rise` units above the base. Any other
 * kind is a plain box: the base in the dark tone, and above it (toward the top of the screen)
 * the front in the light tone, `rise` units tall. A plain stall has red and white stripes.
 */
export function partContext(kind: PartKind, halfW: number, halfH: number, rise: number): GraphicsContext {
  const drawer = BUILDING_ART[kind];
  if (drawer) {
    const size = { w: Math.round(halfW * 2), d: Math.round(halfH * 2), rise: Math.round(rise) };
    const left = -Math.round(halfW);
    const foot = Math.round(halfH);
    const c = new GraphicsContext();
    // The light comes from the upper left: a shadow on the ground at the foot and at the right side.
    // The roof over the pumps stands on thin posts and has none.
    if (kind !== 'gasRoof') {
      const reach = Math.min(4, Math.ceil(size.rise / 8));
      const side = Math.min(size.d, 4 * reach);
      c.rect(left + 1, foot, size.w - 1 + reach, reach - 1).rect(left + size.w, foot - side, reach, side);
      c.fill({ color: COLORS.shadow, alpha: 0.2 });
    }
    return artContext(drawer(size), left, foot - size.d - size.rise, c);
  }
  const [dark, light] = pick(PART_COLORS, kind);
  const c = new GraphicsContext();
  const w = halfW * 2;
  if (rise > 0) {
    const top = -halfH - rise;
    c.rect(-halfW, top, w, rise).fill(kind === 'stall' ? STALL_WHITE : light);
    if (kind === 'stall') {
      for (let x = 0; x < w; x += 8) c.rect(-halfW + x, top, Math.min(4, w - x), rise);
      c.fill(STALL_RED);
    }
    c.rect(-halfW, top, w, 1).rect(-halfW, top, 1, rise).rect(halfW - 1, top, 1, rise).fill(dark);
  }
  return c.rect(-halfW, -halfH, w, halfH * 2).fill(dark);
}

/** A simple traffic light on its base: a dark pole, and a box with three small lights at the top. */
export function trafficLightContext(): GraphicsContext {
  const c = baseShadow(tuning.TALL_RADIUS);
  c.rect(-1, -20, 2, 20).fill(COLORS.outline);
  c.rect(-3, -26, 6, 11).fill(COLORS.outline);
  c.rect(-1, -25, 2, 2).fill(COLORS.red);
  c.rect(-1, -22, 2, 2).fill(COLORS.gold);
  return c.rect(-1, -19, 2, 2).fill(0x4cc35a);
}

/** The drawing of an obstacle that has a look of its own, in any biome. */
export const LOOK_DRAWINGS: Record<NonNullable<Obstacle['look']>, () => GraphicsContext> = {
  tree: treeContext,
  trafficLight: trafficLightContext,
};

/** A chest, centred on its body: a wrapped Christmas present. */
export function chestContext(): GraphicsContext {
  const sprite = pick(SPRITES, 'present');
  return spriteContext(sprite, spriteShadow(sprite, 8));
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

/** The colors of the ice layer: a crack pixel, the light pixel beside it, the stain of weak ice, a pixel about to fall, open water, and its rim. */
export const ICE_LAYER_COLORS = {
  crack: 0x1d3048,
  edge: 0xeaf6ff,
  tint: 0x23384d,
  falling: 0x14263a,
  water: 0x1b3550,
  rim: 0xdcecf6,
} as const;

/**
 * One wagon of the tram of Dresden seen from above, facing right, `length` by `width`: a yellow
 * body, a dark band of windows along each long side, and a dark roof line down the middle. The
 * first and the last wagon have a darker cab at their outer end; every wagon but the last has a
 * coupler to the one behind it. On a line that climbs by `slope` units for each unit of its
 * length, the columns of the wagon shift by whole units: a turned box would lose its pixels.
 * For gentle slopes only, as a leaning wagon gets longer.
 */
export function wagonContext(place: WagonPlace, length: number, width: number, slope = 0): GraphicsContext {
  const hl = Math.round(length / 2);
  const hw = Math.round(width / 2);
  const c = new GraphicsContext();
  /** A box whose columns follow the slope: one rectangle for each run of columns at one height. */
  const box = (x: number, y: number, w: number, h: number) => {
    let from = x;
    for (let at = x + 1; at <= x + w; at++) {
      const shift = Math.round(from * slope);
      if (at < x + w && Math.round(at * slope) === shift) continue;
      c.rect(from, y + shift, at - from, h);
      from = at;
    }
  };
  box(-hl + 1, -hw + 2, 2 * hl, 2 * hw);
  c.fill({ color: COLORS.shadow, alpha: 0.25 });
  // The coupler reaches under both wagons, so that it stays closed on a bend. The outline is a
  // filled box: a line would lie on half units.
  if (place !== 'last') box(-hl - tuning.TRAM_GAP - 2, -4, tuning.TRAM_GAP + 4, 8);
  box(-hl, -hw, 2 * hl, 2 * hw);
  c.fill(COLORS.outline);
  box(-hl + 1, -hw + 1, 2 * hl - 2, 2 * hw - 2);
  c.fill(TRAM_YELLOW);
  // The cab at the outer end, with its window.
  if (place !== 'middle') {
    box(place === 'first' ? hl - 5 : -hl + 1, -hw + 1, 4, 2 * hw - 2);
    c.fill(TRAM_DARK_YELLOW);
    box(place === 'first' ? hl - 2 : -hl + 1, -hw + 3, 1, 2 * hw - 6);
    c.fill(TRAM_GLASS);
  }
  // Windows along both sides, with a post between each pair.
  for (let x = -hl + 6; x + 4 <= hl - 6; x += 5) {
    box(x, -hw + 2, 4, 2);
    box(x, hw - 4, 4, 2);
  }
  c.fill(TRAM_GLASS);
  // The roof line.
  box(-hl + 6, -1, 2 * hl - 12, 2);
  c.fill(COLORS.outline);
  return c;
}
export type WagonPlace = 'first' | 'middle' | 'last';
const TRAM_YELLOW = 0xf2c418;
const TRAM_DARK_YELLOW = 0xc99a12;
const TRAM_GLASS = 0x2b3440;

/** A blackened spot where a pump went off. */
export function scorchContext(): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, 0, 13, 8)
    .fill({ color: COLORS.hair, alpha: 0.35 })
    .ellipse(0, 0, 8, 5)
    .fill({ color: COLORS.hair, alpha: 0.5 })
    .rect(-11, -2, 2, 1)
    .rect(9, 1, 2, 1)
    .rect(-3, 5, 1, 2)
    .rect(4, -6, 1, 1)
    .fill({ color: COLORS.hair, alpha: 0.5 });
}
