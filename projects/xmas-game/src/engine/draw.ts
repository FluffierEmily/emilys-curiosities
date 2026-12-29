// Shapes, sprites and buildings, drawn once into shared Pixi graphics contexts. One unit is one base pixel.
import { GraphicsContext, type Graphics, type Texture } from 'pixi.js';
import { BUILDING_ART } from '../art/buildings/index';
import { BULBS, HALO, haloArt } from '../art/buildings/homes-lights';
import { BOULDER_DETAIL, type BoulderArt } from '../art/boulders';
import { artRects, shade, type ArtRect, type PixelArt } from '../art/canvas';
import { HEART_BEAT, HEART_REST } from '../art/effects/heart';
import { NAIL_BENT, NAIL_LEFT, NAIL_RIGHT, NAIL_STRAIGHT } from '../art/effects/nail';
import { bulbColor, garlandPoints, litColor } from '../art/night/light';
import { PALETTE } from '../art/palette';
import { spriteRuns, type Sprite, type SpriteRun } from '../art/sprite';
import { SPRITES } from '../art/sprites/index';
import { PLAYER_DETAIL } from '../art/sprites/player';
import {
  tuning,
  type Biome,
  type BoulderKind,
  type EnemyKind,
  type HunterKind,
  type ItemId,
  type MapHunterKind,
  type Obstacle,
  type ObstacleKind,
  type Part, type PartKind,
  type Shot,
  type Zone,
} from '../game';
import type { Garland } from '../game/levels/level';

export const COLORS = {
  snow: 0xe4ecf3,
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
  /** Round the letters of a banner and behind the countdown: nearly black, so that white and gold stand out. */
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
  /** A denial letter: a yellow envelope, apart from the white claim forms. */
  envelope: 0xf2d04a,
  /** Terrain: the tree, the iron of a lamppost, the stone of a fountain, and the rest. */
  pine: 0x2f6e3b,
  rock: 0x8a939c,
  iron: 0x3a4048,
  stone: 0xd9d3c7,
  crate: 0xb07a3c,
  van: 0x4f7a5a,
  brick: 0xa0523d,
  /** A trash bag: dark green, apart from the dark battery that an elf throws. */
  bag: 0x2f4a3a,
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
export const PORTAL_BANNER = { title: 'PORTAL OPEN', tag: 'FOLLOW THE ARROW' } as const;

const percent = (factor: number) => `${Math.round((factor - 1) * 100)}%`;

/** The banner at each mark of the countdown: what is different from now on, by the enemy power. */
export const POWER_BANNERS = {
  1: { title: 'ENEMIES', tag: `NOW ${percent(tuning.ENEMY_POWER_SPEED)} FASTER` },
  2: { title: 'ENEMIES', tag: `NOW ${percent(tuning.ENEMY_POWER_HEALTH)} TOUGHER` },
  3: { title: 'ENEMIES', tag: `NOW HIT ${percent(tuning.ENEMY_POWER_DAMAGE)} HARDER` },
} as const;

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
  heatedBlanket: '+ARMOR',
  necklace: '+REVIVE',
  rickyBlue: 'CURL BLAST',
};

/** The joystick overlay under her thumb: the radii of its base and its knob, in base pixels. */
export const STICK = { base: 16, knob: 7 } as const;

/** The top of each drawing of a body. */
const tops = new WeakMap<GraphicsContext, number>();

/** The top of a drawing of `spriteContext`, or of one that sets it by hand, in units from the body's place. */
export function spriteTop(c: GraphicsContext): number {
  return tops.get(c) ?? 0;
}

/**
 * Draws `sprite` into `c`, one unit for each `detail` pixels, with its anchor pixel at the origin: one
 * rectangle for each run, and one fill for each color.
 */
export function spriteContext(sprite: Sprite, c = new GraphicsContext(), detail = 1): GraphicsContext {
  const byColor = new Map<number, SpriteRun[]>();
  tops.set(c, -sprite.anchorY / detail);
  for (const run of spriteRuns(sprite)) {
    const runs = byColor.get(run.color);
    if (runs) runs.push(run);
    else byColor.set(run.color, [run]);
  }
  for (const [color, runs] of byColor) {
    for (const r of runs) c.rect((r.x - sprite.anchorX) / detail, (r.y - sprite.anchorY) / detail, r.width / detail, 1 / detail);
    c.fill(color);
  }
  return c;
}

/** Draws a picture with its upper left corner at (left, top), over what `c` holds: one fill for each color. */
function artContext(art: PixelArt, left: number, top: number, c = new GraphicsContext(), alpha = 1): GraphicsContext {
  const byColor = new Map<number, ArtRect[]>();
  for (const rect of artRects(art)) {
    const rects = byColor.get(rect.color);
    if (rects) rects.push(rect);
    else byColor.set(rect.color, [rect]);
  }
  for (const [color, rects] of byColor) {
    for (const r of rects) c.rect(left + r.x, top + r.y, r.width, r.height);
    c.fill({ color, alpha });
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

/** She shows one of this many directions: right, down, left, and up. */
const TURNS = 4;
/** How far past the middle between two directions she turns before the next one shows, as a share of a quarter turn. */
const TURN_HOLD = 0.05;

/**
 * The entry of `PLAYER_TURNS` for the way that she faces, the closest of the four cardinal
 * directions: 0 right, 1 down, 2 left, 3 up. Near the middle between two of them the `last` one
 * stays, so a thumb that wobbles on a diagonal does not make her flicker.
 */
export function turnOf(last: number, facingX: number, facingY: number): number {
  const at = (Math.atan2(facingY, facingX) / (2 * Math.PI)) * TURNS;
  if (last >= 0) {
    const off = Math.abs(at - last) % TURNS;
    if (Math.min(off, TURNS - off) <= 0.5 + TURN_HOLD) return last;
  }
  return (Math.round(at) + TURNS) % TURNS;
}

/** Her in one of her drawings, centred on her body. */
export function playerContext(sprite: Sprite): GraphicsContext {
  const shadow = new GraphicsContext().ellipse(0, 6, 5, 1.5).fill({ color: COLORS.shadow, alpha: 0.15 });
  return spriteContext(sprite, shadow, PLAYER_DETAIL);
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
  tops.set(c, -7);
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
  tops.set(c, -11);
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

/** A hunter in one of its poses, facing right, over a shadow of the radius. */
function hunterContext(pose: string, shadow: number, warns = false): GraphicsContext {
  const drawn = pick(SPRITES, pose);
  const sprite = warns ? { ...drawn, palette: warnPalette(drawn.palette) } : drawn;
  return shadow > 0 ? spriteContext(sprite, spriteShadow(sprite, shadow)) : spriteContext(sprite);
}

/** The poses of a hunter of a map. `Warns` is the other half of the blink of `Act`. */
export type MapHunterPose = 'A' | 'B' | 'Act' | 'Rest' | 'Warns';

/** A hunter of a map in a pose. One that has no drawing for it stands as in `A`. */
export function mapHunterContext(kind: MapHunterKind, pose: MapHunterPose): GraphicsContext {
  const name = `${kind}${pose === 'Warns' ? 'Act' : pose}`;
  return hunterContext(name in SPRITES ? name : `${kind}A`, kind === 'icePike' && pose !== 'Rest' ? 0 : tuning.HUNTER_RADIUS[kind] + 1, pose === 'Warns');
}

/** One drawing for each pose of the hunters. The two of a walk, and the two of the lights, take turns. */
export const HUNTER_DRAWINGS = {
  snakeA: () => hunterContext('tinselSnakeA', 10),
  snakeB: () => hunterContext('tinselSnakeB', 10),
  wrapA: () => hunterContext('tinselWrapA', 0),
  wrapB: () => hunterContext('tinselWrapB', 0),
  catA: () => hunterContext('yuleCatStalkA', 13),
  catB: () => hunterContext('yuleCatStalkB', 13),
  catReady: () => hunterContext('yuleCatReady', 14),
  /** The other half of the blink before the pounce. */
  catWarns: () => hunterContext('yuleCatReady', 14, true),
  catPounce: () => hunterContext('yuleCatPounce', 14),
  catSit: () => hunterContext('yuleCatSit', 9),
  krampusA: () => hunterContext('krampusWalkA', 10),
  krampusB: () => hunterContext('krampusWalkB', 10),
  krampusReady: () => hunterContext('krampusReady', 10),
  krampusChain: () => hunterContext('krampusChain', 10),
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

/** One drawing for each enemy kind that is no hunter and no boss. */
export const ENEMY_DRAWINGS: Record<Exclude<EnemyKind, HunterKind | 'boss'>, () => GraphicsContext> = {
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

/** A boulder on the ground: its picture, and the shadow that it throws away from the light. */
export function boulderContext(kind: BoulderKind, { art, anchorX, anchorY }: BoulderArt, texture: Texture): GraphicsContext {
  const { radius, height } = tuning.BOULDERS[kind];
  const c = new GraphicsContext()
    .ellipse(radius * 0.25 + height * 0.12, 1, radius * 1.05 + height * 0.12, radius * 0.8)
    .fill({ color: COLORS.shadow, alpha: 0.16 })
    .ellipse(1, 1, radius * 1.08, radius * 0.86)
    .fill({ color: COLORS.shadow, alpha: 0.2 });
  const px = BOULDER_DETAIL;
  // Pixi draws a texture with the alpha of the last fill.
  return c.setFillStyle({ color: 0xffffff, alpha: 1 }).texture(texture, 0xffffff, -anchorX / px, -anchorY / px, art.width / px, art.height / px);
}

/** A small bunch of fallen twigs, low on the ground, 13 units wide and 8 tall. */
export function branchContext(): GraphicsContext {
  return spriteContext(pick(SPRITES, 'twigs'), baseShadow(tuning.BRANCH_RADIUS + 1));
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

/** A small bunch of driftwood twigs, pale and bare, 13 units wide and 8 tall. */
export function driftwoodContext(): GraphicsContext {
  return spriteContext(pick(SPRITES, 'driftwoodTwigs'), baseShadow(tuning.BRANCH_RADIUS + 1));
}

/** The drawing of each obstacle kind in each biome. Each stands on the centre of its base. A biome with no low one has boulders. */
export const OBSTACLE_DRAWINGS: Record<Biome, Partial<Record<ObstacleKind, () => GraphicsContext>>> = {
  forest: { tall: treeContext, branch: branchContext },
  lake: { tall: lakeTreeContext, branch: branchContext },
  dresden: { tall: lamppostContext, low: fountainContext, branch: crateContext },
  sandyHook: { tall: needleTreeContext, branch: driftwoodContext },
  suburb: { tall: parkedCarContext, low: mailboxContext, branch: trashBagContext },
};

/** One drawing for each zone kind, for a zone of `radius` units. `hail.ts` draws the hail, and `nailContexts` the nails. */
export const ZONE_DRAWINGS: Record<Exclude<Zone['kind'], 'hail' | 'nail'>, (radius: number) => GraphicsContext> = {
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
};

/** The shapes of a nail, each with the units to the side from its foot to its point. */
const NAIL_LOOKS = [
  { sprite: NAIL_STRAIGHT, tipX: 0 },
  { sprite: NAIL_RIGHT, tipX: 3 },
  { sprite: NAIL_LEFT, tipX: -3 },
  { sprite: NAIL_BENT, tipX: 4 },
];
const NAIL_TIP_Y = -11;
/** The moments of a glint: none, a small star on the point, and a large one. */
const NAIL_GLINTS = 3;
/** Seconds from one glint of a nail to the next, and the seconds that it lasts. */
const NAIL_GLINT_GAP = 2.6;
const NAIL_GLINT_SECONDS = 0.36;

/** Every drawing of a nail: each shape at each moment of its glint. */
export function nailContexts(): GraphicsContext[] {
  return Array.from({ length: NAIL_LOOKS.length * NAIL_GLINTS }, (_, i) =>
    nailContext(NAIL_LOOKS[Math.floor(i / NAIL_GLINTS)], i % NAIL_GLINTS),
  );
}

/** Which of `nailContexts` a nail shows at `time`. The nails glint one after another. With `calm` they never do. */
export function nailFrame(id: number, time: number, calm: boolean): number {
  const look = (id % NAIL_LOOKS.length) * NAIL_GLINTS;
  const t = (time + id * 0.43) % NAIL_GLINT_GAP;
  if (calm || t >= NAIL_GLINT_SECONDS) return look;
  // Small, large, and small again.
  return look + (Math.floor((t / NAIL_GLINT_SECONDS) * 3) === 1 ? 2 : 1);
}

function nailContext({ sprite, tipX }: (typeof NAIL_LOOKS)[number], glint: number): GraphicsContext {
  // The shadow of the head, and the long one of the spike, away from the light.
  const c = new GraphicsContext()
    .rect(-3, 1, 11, 2)
    .rect(5, 0, 5, 1)
    .rect(7, -1, 5, 1)
    .fill({ color: COLORS.shadow, alpha: 0.35 });
  spriteContext(sprite, c);
  if (glint === 0) return c;
  return c
    .rect(tipX - glint, NAIL_TIP_Y, 2 * glint + 1, 1)
    .rect(tipX, NAIL_TIP_Y - glint, 1, 2 * glint + 1)
    .fill(COLORS.white);
}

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

const STALL_RED = 0xc8383a;
const STALL_WHITE = 0xf6f2ea;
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
  gate: [0x6d5a45, 0xa89275],
  decor: [0x9a1b27, 0xd0262b],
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
export function partContext(kind: PartKind, halfW: number, halfH: number, rise: number, style?: number): GraphicsContext {
  const drawer = BUILDING_ART[kind];
  if (drawer) {
    const size = { w: Math.round(halfW * 2), d: Math.round(halfH * 2), rise: Math.round(rise), style };
    const left = -Math.round(halfW);
    const foot = Math.round(halfH);
    const c = new GraphicsContext();
    // The light comes from the upper left: a shadow on the ground at the foot and at the right side.
    // The roof over the pumps, a gate, and a Christmas figure stand on thin posts and have none.
    if (kind !== 'gasRoof' && kind !== 'gate' && kind !== 'decor') {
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

/**
 * The halos of the lights of a part, placed as its picture is, or nothing for a part without lights.
 * The bulbs take turns: in each of the two phases every second one is bright.
 */
export function glowContext({ kind, halfW, halfH, rise, style }: Omit<Part, 'id' | 'x' | 'y' | 'solid'>, phase: number): GraphicsContext | null {
  const size = { w: Math.round(halfW * 2), d: Math.round(halfH * 2), rise: Math.round(rise), style };
  const bulbs = style === undefined ? [] : (BULBS[kind]?.(size) ?? []);
  if (bulbs.length === 0) return null;
  const left = -Math.round(halfW);
  const top = Math.round(halfH) - size.d - size.rise;
  const c = artContext(haloArt(size, bulbs, phase), left - HALO, top - HALO, new GraphicsContext(), 0.34);
  bulbs.forEach((b, i) => {
    if (i % 2 === phase) c.rect(left + b.x, top + b.y, 1, 1);
  });
  return c.fill({ color: COLORS.white, alpha: 0.6 });
}

/** A picture as a texture, placed as `partContext` places the picture of a building. For pictures with a color of its own for most pixels, where rectangles would be too many. */
export function litPartContext({ halfW, halfH, kind }: Part, texture: Texture, height: number): GraphicsContext {
  const c = new GraphicsContext();
  const [left, foot] = [-Math.round(halfW), Math.round(halfH)];
  if (kind !== 'zwingerGate') c.rect(left + 1, foot, Math.round(halfW * 2) - 1, 2).fill({ color: COLORS.shadow, alpha: 0.35 });
  // A texture takes the alpha of the last fill.
  c.rect(0, 0, 0, 0).fill({ color: COLORS.white, alpha: 1 });
  return c.texture(texture, 0xffffff, left, foot - height);
}

/** The Christmas tree at night: its needles and its snow are dim, and its baubles, its star, and a string of bulbs shine. */
export function nightTreeContext(): GraphicsContext {
  const tree = pick(SPRITES, 'tree');
  const shining = new Set<number>([PALETTE.gold, PALETTE.goldLight, PALETTE.red]);
  const palette = Object.fromEntries(Object.entries(tree.palette).map(([key, color]) => [key, shining.has(color) ? shade(color, 0.12) : litColor(color, [0.62, 0.58, 0.6], 0, 0)]));
  const c = spriteContext({ ...tree, palette }, baseShadow(tuning.TALL_RADIUS));
  return c.rect(-3, -15, 1, 1).rect(2, -12, 1, 1).rect(-5, -9, 1, 1).rect(5, -7, 1, 1).rect(-1, -5, 1, 1).fill(PALETTE.goldLight);
}

/** A soft round light in the air, for a layer that adds its colors: weak steps that lie on each other. */
export function haloContext(radius: number, color: number): GraphicsContext {
  const c = new GraphicsContext();
  for (const share of [1, 0.74, 0.5, 0.28]) c.circle(0, 0, Math.round(radius * share)).fill({ color, alpha: 0.1 });
  return c;
}

/** The light that the first wagon of a tram throws ahead of it, along the x axis. */
export function headlightContext(): GraphicsContext {
  const c = new GraphicsContext();
  for (const [length, half] of [[96, 26], [72, 19], [46, 13]] as const) c.poly([0, -5, length, -half, length + 6, 0, length, half, 0, 5]).fill({ color: 0xffd58a, alpha: 0.11 });
  return c;
}

/** The light that falls out of the windows of a wagon, at both sides. */
export function wagonLightContext(length: number, width: number): GraphicsContext {
  const c = new GraphicsContext();
  for (const out of [16, 10, 5]) c.roundRect(-length / 2 - out / 2, -width / 2 - out, length + out, width + 2 * out, out).fill({ color: 0xffb95e, alpha: 0.09 });
  return c;
}

/** The bulbs of a garland, from its first end, with the wire between them. */
export function garlandContext(garland: Garland): GraphicsContext {
  const c = new GraphicsContext();
  const [x0, y0] = garland.from;
  const at = (b: { x: number; y: number; z: number }) => [Math.round(b.x - x0), Math.round(b.y - b.z - y0)] as const;
  for (const b of garlandPoints(garland, 1.5)) c.rect(...at(b), 1, 1);
  c.fill({ color: COLORS.outline, alpha: 0.6 });
  garlandPoints(garland, 6).forEach((b, k) => {
    const [x, y] = at(b);
    c.circle(x + 0.5, y + 1.5, 3).fill({ color: bulbColor(k), alpha: 0.22 });
    c.rect(x, y + 1, 1, 2).fill(bulbColor(k));
  });
  return c;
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

/** Half the width of the block of ice round a frozen present, and its top and bottom, in units from the middle. */
const ICE_BLOCK = { half: 11, top: -12, bottom: 8 };

/**
 * A present in a block of clear ice, `stage` 0 to 2: whole, with cracks, and with the top melted
 * away and a puddle at its foot.
 */
export function frozenChestContext(stage: number): GraphicsContext {
  const { half, bottom } = ICE_BLOCK;
  const top = ICE_BLOCK.top + stage * 5;
  const wide = half * 2 + 1;
  const tall = bottom - top;
  const c = new GraphicsContext().rect(-half, bottom - 1, wide, 3).fill({ color: COLORS.shadow, alpha: 0.25 });
  if (stage > 0) c.rect(-half - 1 - stage, bottom - 1, wide + 2 + stage * 2, 2).fill({ color: COLORS.dash, alpha: 0.45 });
  spriteContext(pick(SPRITES, 'present'), c);
  // The block: a clear front with cut corners, in a rim of its own.
  c.rect(-half + 1, top, wide - 2, tall).fill({ color: COLORS.glass, alpha: 0.38 });
  c.rect(-half + 1, top - 1, wide - 2, 1).rect(-half + 1, bottom, wide - 2, 1).fill(COLORS.dash);
  c.rect(-half, top, 1, tall).rect(half, top, 1, tall).fill(COLORS.dash);
  // The light on its upper edge, and two glints across the front.
  c.rect(-half + 1, top, wide - 2, 2).fill({ color: COLORS.white, alpha: 0.85 });
  for (let k = 0; k < 5; k++) c.rect(-half + 7 - k, top + 3 + k, 2, 1);
  for (let k = 0; k < 3; k++) c.rect(half - 3 - k, bottom - 5 + k, 1, 1);
  c.fill({ color: COLORS.white, alpha: 0.9 });
  if (stage > 0) {
    for (const [x, y] of [[3, 0], [4, 1], [3, 2], [2, 3], [3, 4], [5, 3], [6, 4], [2, 5], [1, 6]]) c.rect(x, y - 4 + stage, 1, 1);
    c.fill(COLORS.dash);
  }
  return c;
}

/** The dark green wire of a string of lights, and the sockets. */
const LIGHT_WIRE = 0x1f4a2c;
/** The colors of the bulbs of a string of lights, lit and off. */
const RING_BULBS = [
  { lit: 0xff4040, off: 0x7a3638 },
  { lit: 0xffd23f, off: 0x80703a },
  { lit: 0x4fe06a, off: 0x356b42 },
  { lit: 0x4fb4ff, off: 0x365d80 },
];

/**
 * Draws a string of Christmas lights in a circle on the ground. The first `lit` of its `count`
 * bulbs shine, clockwise from the top, and every second one of those is brighter by `blink`.
 */
export function drawLightRing(g: Graphics, cx: number, cy: number, radius: number, count: number, lit: number, warm: boolean, blink: number): void {
  g.circle(cx, cy, radius).fill({ color: warm ? COLORS.gold : COLORS.shield, alpha: warm ? 0.2 : 0.12 });
  g.circle(cx, cy, radius).stroke({ width: 1, color: LIGHT_WIRE });
  for (let k = 0; k < count; k++) {
    const a = -Math.PI / 2 + (k / count) * Math.PI * 2;
    // The bulbs hang to either side of the wire in turn.
    const r = radius + (k % 2 === 0 ? 2 : -2);
    const x = Math.round(cx + Math.cos(a) * r);
    const y = Math.round(cy + Math.sin(a) * r);
    const color = RING_BULBS[k % RING_BULBS.length]!;
    const shines = k < lit;
    if (shines) {
      const bright = k % 2 === blink;
      g.circle(x, y, bright ? 6 : 4).fill({ color: color.lit, alpha: bright ? 0.35 : 0.22 });
    }
    // The socket and a dark rim, and in it the round bulb with its tip.
    g.rect(x - 1, y - 3, 3, 7).rect(x - 2, y - 1, 5, 3).fill(LIGHT_WIRE);
    g.rect(x - 1, y - 1, 3, 3).rect(x, y + 2, 1, 1).fill(shines ? color.lit : color.off);
    if (shines) g.rect(x - 1, y - 1, 1, 1).fill(COLORS.white);
  }
}

/** The three moments of the beat of a healing heart, with the reach of its glow in pixels: at rest, swollen, and fading. */
const HEART_BEATS = [
  { sprite: HEART_REST, glow: 2 },
  { sprite: HEART_BEAT, glow: 4 },
  { sprite: HEART_REST, glow: 3 },
];
/** The least height of a healing heart over the ground, and how many heights it has, in units. */
const HEART_LIFT = 2;
const HEART_LIFTS = 4;
/** Seconds of one beat, and of one rise and fall. */
const HEART_BEAT_SECONDS = 1.1;
const HEART_HOVER_SECONDS = 2.2;
const HEART_GLOW = 0xff5c8a;

/** Every drawing of a healing treat: a glowing heart over its shadow, for each height and each moment of its beat. */
export function treatContexts(): GraphicsContext[] {
  return Array.from({ length: HEART_LIFTS * HEART_BEATS.length }, (_, i) =>
    heartContext(HEART_BEATS[i % HEART_BEATS.length], HEART_LIFT + Math.floor(i / HEART_BEATS.length)),
  );
}

/** Which of `treatContexts` a treat shows at `time`. The hearts don't beat all at once. With `calm` they hold still. */
export function treatFrame(id: number, time: number, calm: boolean): number {
  if (calm) return 0;
  const seconds = time + id * 0.37;
  const beat = (seconds / HEART_BEAT_SECONDS) % 1;
  // Two knocks close together, and then a rest, as a heart does.
  const moment = beat < 0.14 || (beat >= 0.26 && beat < 0.4) ? 1 : beat < 0.6 ? 2 : 0;
  const height = (1 - Math.cos((seconds / HEART_HOVER_SECONDS) * Math.PI * 2)) / 2;
  return Math.round(height * (HEART_LIFTS - 1)) * HEART_BEATS.length + moment;
}

function heartContext({ sprite, glow }: (typeof HEART_BEATS)[number], lift: number): GraphicsContext {
  // The higher the heart, the smaller its shadow.
  const half = Math.round(5 - lift / 2);
  const ground = tuning.TREAT_RADIUS + 1;
  const c = new GraphicsContext()
    .rect(-half, ground, half * 2 + 1, 1)
    .rect(1 - half, ground + 1, half * 2 - 1, 1)
    .fill({ color: COLORS.shadow, alpha: 0.25 });
  // The glow has the shape of the heart. Each layer reaches one pixel less far than the last, so it is brightest at the heart.
  const runs = spriteRuns(sprite);
  for (let reach = glow; reach > 0; reach--) {
    const rows = new Map<number, [number, number]>();
    for (const r of runs) {
      for (let dy = -reach; dy <= reach; dy++) {
        const wide = Math.round(Math.sqrt(reach * reach - dy * dy));
        const [from, to] = rows.get(r.y + dy) ?? [Infinity, -Infinity];
        rows.set(r.y + dy, [Math.min(from, r.x - wide), Math.max(to, r.x + r.width + wide)]);
      }
    }
    for (const [y, [from, to]] of rows) c.rect(from - sprite.anchorX, y - sprite.anchorY - lift, to - from, 1);
    c.fill({ color: HEART_GLOW, alpha: 0.2 });
  }
  return spriteContext({ ...sprite, anchorY: sprite.anchorY + lift }, c);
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
