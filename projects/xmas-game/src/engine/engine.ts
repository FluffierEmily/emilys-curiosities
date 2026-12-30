// Runs one game: owns the game state, the Pixi scene, and input, and drives them with the loop.
import {
  Application,
  BufferImageSource,
  Container,
  Graphics,
  Texture,
  TilingSprite,
  GraphicsContext,
} from 'pixi.js';
import { audio, type Audio } from '../audio/audio.ts';
import { soundOf } from '../audio/events.ts';
import { GLOW_REACH } from '../art/effects/portal';
import { boulderArt, BOULDER_DETAIL, boulderKey, boulderOf, type BoulderArt } from '../art/boulders';
import { ITEM_SPRITES } from '../art/item-icons';
import { BOSS_DETAIL, keyArt, lockedPresentArt } from '../art/bosses';
import { PLAYER_DETAIL, PLAYER_RUNS, PLAYER_TURNS, RUN_FRAME_UNITS } from '../art/sprites/player.ts';
import {
  createGame,
  giveItem,
  groundKindAt,
  idleInput,
  ITEM_IDS,
  ITEMS,
  LEVEL_SIZE,
  levelOf,
  MAP_HUNTERS,
  coverOf,
  MAX_DRAW_HEIGHT,
  obstaclesNear,
  partsNear,
  retire,
  snowPatchesNear,
  startDeer,
  startPumps,
  stageTram,
  startTrams,
  step,
  tuning,
  type Biome,
  type Deer,
  type EnemyKind,
  type HunterKind,
  type HunterPhase,
  type MapHunterKind,
  type GameEvent,
  type GameState,
  type IceLayer,
  type Input,
  type Chest,
  isThawing,
  type ItemId,
  type Obstacle,
  type ObstacleKind,
  type Part,
  type SnowPatch,
  type Zone,
} from '../game';
import { SHOT_KINDS } from '../game/stages';
import { ALL_HUNTERS, isHunter, passesOver } from '../game/hunter-kinds';
import { hunterSpot, newHunt } from '../game/hunters';
import { aimLength, noticeSpeed, withHerSpeed } from '../game/map-hunters';
import { newStab } from '../game/dagger-elf';
import { newWolf } from '../game/wolf';
import {
  crackThreshold,
  ICE_BROKEN,
  ICE_FALLING_MAX,
  ICE_FALLING_MIN,
  ICE_SIDE,
  ICE_THIN_MAX,
  ICE_THIN_MIN,
  mark as markIce,
  startBreak,
  updateIce,
} from '../game/thin-ice';
import { HUNTER_TIPS } from '../hunter-tips';
import type { RunResult, RunStatus } from '../store';
import { STEP } from './clock';
import {
  installDebug,
  type XmasGameArrow,
  type XmasGameFrameTimes,
  type XmasGamePortalArrow,
  type XmasGameShowcase,
} from './debug';
import {
  arrowContext,
  BIOME_NAMES,
  carContext,
  chestContext,
  drawLightRing,
  frozenChestContext,
  COLORS,
  curledContext,
  DAGGER_ELF_DRAWINGS,
  DEER_DRAWINGS,
  HUNTER_DRAWINGS,
  mapHunterContext,
  nailContexts,
  nailFrame,
  type MapHunterPose,
  ENEMY_DRAWINGS,
  FACE_TURN,
  ICE_LAYER_COLORS,
  ITEM_TAGS,
  LOOK_DRAWINGS,
  boulderContext,
  OBSTACLE_DRAWINGS,
  glowContext,
  partContext,
  lapTag,
  pick,
  playerContext,
  PORTAL_BANNER,
  POWER_BANNERS,
  scorchContext,
  SHOT_DRAWINGS,
  snowballContext,
  spriteContext,
  spriteTop,
  STICK,
  ZONE_DRAWINGS,
  stickBaseContext,
  turnOf,
  stickKnobContext,
  wagonContext,
  type WagonPlace,
  WOLF_DRAWINGS,
  treatContexts,
  treatFrame,
} from './draw';
import { createHail } from './hail';
import { createNight } from './night';
import { createPortalView } from './portal';
import { BOSS_BAR_H, BOSS_NAMES, createBossView } from './boss';
import { createShrineView, SHRINE_COLORS } from './shrines';
import { createWarp } from './warp';
import { createSurge, drawPortalCall, drawSparkle, PORTAL_COLORS, portalPulse, TIER_COLORS } from './celebrate';
import { createEffects } from './effects';
import { GLYPH_HEIGHT, textPixels, type TextPixels } from './font';
import { createGroundSource } from './ground';
import { createHudText, type TextLine } from './hud-text';
import { Controls, type StickView } from './input';
import { startLoop } from './loop';
import { formatTime, interpolate, mod } from './math';
import { fillKinds, fillPool, keepGraphics, place } from './pool';
import { pictureTexture, textureOf } from './texture';
import { createWater } from './water';
import { fitView, NO_INSETS, safeInsets, type Insets } from './view';

/** Pause on her last frame before the end screen, ms. */
export const OVER_DELAY_MS = 800;
/** Size of one HUD font unit in base pixels. */
const FONT_SCALE = 2;
/** A body that moved farther than this in one step was placed, not walked: draw it unblended. */
const SNAP_DISTANCE = 16;
/** Window for the dev frame-rate and frame-time readings, ms. */
const FPS_WINDOW_MS = 3000;
/** HUD margin in from the safe edges, base pixels. */
const HUD_MARGIN = 4;
/** Health bar size, base pixels: the inner width at the starting maximum health, the widest it grows, and the height. */
const BAR_W = 50;
const BAR_MAX_W = 80;
const BAR_H = 6;
/** Side of one dash charge pip, base pixels. */
const PIP = 6;
/** Space between the health bar and the row of pips, base pixels. */
const PIP_GAP = 3;
/** Radius of the ring round her that fills with the charge of a curl, base pixels. */
const CHARGE_RADIUS = 12;
/** Seconds that the banner with an item's name shows. */
const BANNER_SECONDS = 2;
/** Seconds that the call of the open portal lasts: its large banner, the glow, and the large arrow. */
const PORTAL_SECONDS = 4;
/** The size of the letters of its title, and of its arrow at the top of a pulse. */
const PORTAL_SCALE = 3;
const PORTAL_ARROW_SCALE = 2;
/** Space between the middle of the portal's arrow and the plate of the countdown, base pixels. */
const PORTAL_ARROW_GAP = 13;
/** A shrine within this many units has an arrow. */
const SHRINE_ARROW_REACH = 450;
/** Seconds that an item's banner shows at least. It leaves then when another one waits, to give the field back sooner. */
const BANNER_SHORT = 1.2;
/** Units inside the edge of the view at which a hunter counts as seen. */
const MEET_INSET = 4;
/** Most banners that wait. */
const BANNER_QUEUE_MAX = 4;
/** Radius of the pause button's drawing, base pixels. */
const PAUSE_RADIUS = 6;
/** Radius of its touch area: 10 units is 46 CSS px across on a phone 390 px wide. */
const PAUSE_REACH = 10;
/** Space between the countdown and what is beside it, base pixels. */
const PAUSE_GAP = 3;
/** Space between the countdown and the banner, and between the sprite of a banner and its name, base pixels. */
const BANNER_GAP = 3;
/** The width of the dark outline round the letters of a banner, base pixels. */
const BANNER_OUTLINE = 1;
/** Units of one pixel of the sprite in a banner. */
const BANNER_SPRITE_SCALE = 2;
/** Seconds that the banner and her protection last in the staged scene, for a screenshot. */
const SCENE_SECONDS = 10;
/** Seconds that the flash ring of a revive grows. */
const REVIVE_FLASH = 0.4;
/** The tip of an edge arrow stays this far in from the safe edges, base pixels. */
const ARROW_INSET = 3;
/** The plate of the countdown, base pixels: its top under the safe edge, its inner edge, its height, and its width in landscape. */
const STAGE_Y = 2;
const STAGE_PAD = 3;
/** The height of the bar under the time. */
const PROGRESS_H = 5;
const STAGE_H = STAGE_PAD * 2 + GLYPH_HEIGHT * FONT_SCALE + 3 + PROGRESS_H;
const STAGE_LANDSCAPE_W = 80;
const STAGE_PORTRAIT_W = 50;
/** Bulbs on the string of lights round a frozen present, a multiple of the 4 colors. */
const THAW_BULBS = 24;
/** Seconds between two twinkles of those lights. */
const THAW_TWINKLE = 0.4;
/** Side of an item sprite in its own pixels. */
const ITEM_SIDE = 32;
/** Height of an item's banner with its large sprite and a name on two lines. */
const BANNER_ITEM_H =
  2 * BANNER_OUTLINE + ITEM_SIDE * BANNER_SPRITE_SCALE + BANNER_GAP + 3 * (GLYPH_HEIGHT * FONT_SCALE + 2) - 2;
/** Seconds from the opening of the whirl after a portal until the power surges round her. */
const LANDING_SECONDS = 0.35;
/** The height of the name and the health bar of a boss, and the most and least width of the bar. */
const BOSS_BAR_ROOM = GLYPH_HEIGHT + 2 + BOSS_BAR_H + 4;
const BOSS_BAR_MAX = 200;
/** Seconds that all enemies flash when they get a new power. */
const POWER_FLASH = 0.5;
/** The banner of a hunter: its name, and what beats it. The font has capitals only. */
function hunterBanner(kind: HunterKind, elite = false): BannerEntry {
  const { name, tip } = HUNTER_TIPS[kind];
  if (elite) return { title: name.toUpperCase(), tag: 'TWICE AS STRONG', seconds: BANNER_SECONDS };
  return { title: name.toUpperCase(), tag: tip.toUpperCase(), seconds: BANNER_SECONDS };
}
/** Units that the Yule Cat is drawn above the ground at the top of a jump, and how far in front of what stands there. */
const CAT_JUMP = 14;
const CAT_JUMP_FRONT = 60;
/** The hunters that pass everything and are still drawn among what stands round them. */
const WALKS_BELOW: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['yuleCat', 'oldFir', 'icePike']);
/** The top of the lantern of the keeper, and the height from which a cannon ball falls, in units. */
const LANTERN = { x: 11, y: -18 };
const BALL_FALL = 90;
/** The hand of Krampus from his centre, and the space between two links of his chain, in units. */
const CHAIN_HAND = { x: 13, y: -11 };
const CHAIN_LINK = 4;
/** Seconds that the flash of a bursting clock shows. */
const CLOCK_FLASH = 0.3;
/** Width of a car's warning line, base pixels. */
const CAR_WARN_WIDTH = 4;
/** Half length of the arrow at the screen edge where a warned car comes in, base pixels. */
const CAR_ARROW = 5;
/** Seconds that the puff of a broken obstacle shows. */
const PUFF_SECONDS = 0.3;
/** Seconds that the splash of a fall through the ice, or of a snowman that sinks, shows. */
const SPLASH_SECONDS = 0.5;
/** Seconds that the flash of a pump's blast grows and fades. */
const BLAST_SECONDS = 0.4;
/** Blasts that can flash at once: a chain of all six pumps, and some to spare. */
const BLAST_POOL = 8;
/** The drawing of a wagon leans in this many steps for each unit of slope. */
const WAGON_SLOPE_STEPS = 32;
/** Times each second that a hunter changes between the two poses of its walk or of its lights. */
const HUNTER_STEP_RATE = 5;
/** Times each second that a running wolf changes between its two poses. */
const WOLF_RUN_RATE = 8;
/** Pictures a second of a running deer, and the seconds in which a grazing one looks up once. */
const DEER_RUN_RATE = 7;
const DEER_LOOK_SECONDS = 4;
/** The obstacles and snow patches in view are looked up again when she crosses a block of this side. */
const TERRAIN_BLOCK = 32;
/** Extra reach of that lookup past the view's half size: the block, and the height of a tall drawing. */
const TERRAIN_MARGIN = TERRAIN_BLOCK + MAX_DRAW_HEIGHT + 8;
/** Opacity of a tall solid while someone stands behind it. */
const SEE_THROUGH_ALPHA = 0.5;
/** Opacity of a building while someone stands behind it, and of a roof while she is under it. */
const PART_SEE_THROUGH_ALPHA = 0.45;
const ROOF_SEE_THROUGH_ALPHA = 0.3;
/** How long each of the two phases of the Christmas lights lasts. */
const TWINKLE_SECONDS = 0.8;
/** The tallest rise of any part; the lookup of parts reaches this far past the view. */
const PART_RISE_MAX = 140;
/** Side of the ground sprite: the largest view, with a margin. */
const GROUND_SIDE = Math.max(tuning.MAX_VIEW_LONG, tuning.MAX_VIEW_SHORT) + 48;
/** Places in the staged scene that no obstacle base may crowd: her, a chest, the treat, two enemies. */
/** Rings of 20 units that the search of the staged scene covers: a whole tile of the level. */
const SCENE_RINGS = LEVEL_SIZE / 40;
const SCENE_KEEP: [number, number][] = [
  [0, 0],
  [30, -40],
  [-30, 25],
  [55, 35],
  [-20, 60],
];

/** A banner: a title at twice the font size, and a tag under it. */
interface BannerEntry {
  title: string;
  tag: string;
  seconds: number;
  /** Set for the banner of an item, which shows its sprite. Only these make room when the queue is full. */
  item?: ItemId;
  /** Set for the banner of the open portal, which is larger and calls her with a glow. */
  portal?: boolean;
}

function itemBanner(item: ItemId, seconds: number): BannerEntry {
  return { title: ITEMS[item].name, tag: ITEM_TAGS[item], seconds, item };
}

/** A picture of `BOSS_DETAIL` pixels a unit as a drawing: its middle at x 0, and its lower edge `foot` units under y 0. With 0 its corner is at the origin. */
function pixelContext(texture: Texture, width: number, height: number, foot: number): GraphicsContext {
  const w = width / BOSS_DETAIL;
  const h = height / BOSS_DETAIL;
  return new GraphicsContext().setFillStyle({ color: 0xffffff, alpha: 1 }).texture(texture, 0xffffff, foot === 0 ? 0 : -w / 2, foot === 0 ? 0 : foot - h, w, h);
}

/** Makes one context from each drawing in `table`. */
function build<T extends Partial<Record<string, () => GraphicsContext>>>(table: T): { [K in keyof T]: GraphicsContext } {
  const out = {} as { [K in keyof T]: GraphicsContext };
  for (const k of Object.keys(table) as (keyof T)[]) out[k] = table[k]!();
  return out;
}

export interface EngineOptions {
  /** Aborting before Pixi finishes starting makes `startEngine` clean up and return null. */
  signal: AbortSignal;
  /** Called once in a run: a moment after her health reaches zero, or at once by `end`. */
  onOver: (result: RunResult) => void;
  /** The player asks for the pause: the pause button, Escape or P, or a hidden page. */
  onPause?: (run: RunStatus) => void;
  /** Called once in a run, in the frame in which she finishes lap 1. The engine holds still. */
  onLapOne?: () => void;
  /** Called for every item she finds. */
  onItem?: (id: ItemId) => void;
  /** Called for each kind of hunter when the first one of the run is in view. It may hold the engine. */
  onHunter?: (kind: HunterKind) => void;
  /** Called with how far the run is when the page is hidden during a run. */
  onProgress?: (result: RunResult) => void;
  seed?: number;
  /** Tests: called once with the new run's state, before the first step. */
  inspect?: (state: GameState) => void;
  /** Factor of the game clock: 2 runs the whole game twice as fast. 1 by default. */
  speed?: number;
  /** The sound player. The game's own by default; a test passes its own. */
  audio?: Pick<Audio, 'play' | 'suspend' | 'resume'>;
}

export interface Engine {
  /**
   * True holds the run still: no step runs, no input is read, and the canvas keeps its last
   * frame. Held touches and keys are released. False goes on without catching up.
   */
  setPaused(paused: boolean): void;
  /** Ends the run now, also while paused: `onOver` in the same task. `onOver` never comes twice. */
  end(): void;
  /** Stops the loop, removes listeners and the canvas, and frees Pixi. Safe to call twice. */
  destroy(): void;
}

/** Starts a run drawn into a new canvas inside `host`. */
export async function startEngine(host: HTMLElement, options: EngineOptions): Promise<Engine | null> {
  const { signal, onOver } = options;
  const sounds = options.audio ?? audio;
  const speed = options.speed ?? 1;
  const app = new Application();
  // The view follows the screen; `layout` sets the real size before the first frame.
  let viewW = tuning.MAX_VIEW_SHORT;
  let viewH = tuning.MAX_VIEW_LONG;
  let safe: Insets = { ...NO_INSETS };
  await app.init({
    width: viewW,
    height: viewH,
    // She and the boulders have finer pixels than the rest, which keeps its whole units.
    resolution: BOULDER_DETAIL,
    autoDensity: false,
    antialias: false,
    roundPixels: true,
    background: COLORS.snow,
    autoStart: false,
    preference: 'webgl',
  });
  if (signal.aborted) {
    app.destroy({ removeView: true }, { children: true });
    return null;
  }

  const state: GameState = createGame(options.seed ?? (Math.random() * 2 ** 32) | 0);
  options.inspect?.(state);
  const controls = new Controls(host);

  // Scene: ground, then the world (bodies sorted by y, snowballs on top), then the HUD.
  const turnContexts = PLAYER_TURNS.map(playerContext);
  const heartContexts = treatContexts();
  const nailDrawings = nailContexts();
  const runContexts = PLAYER_RUNS.map((frames) => frames.map(playerContext));
  const contexts = {
    curled: curledContext(),
    snowball: snowballContext(tuning.SNOWBALL_RADIUS),
    chest: chestContext(),
    arrow: arrowContext(),
    portalArrow: arrowContext(COLORS.portal),
    hunterArrow: arrowContext(COLORS.warn),
    survivalArrow: arrowContext(SHRINE_COLORS.survival),
    battleArrow: arrowContext(COLORS.white),
    stickBase: stickBaseContext(),
    stickKnob: stickKnobContext(),
    scorch: scorchContext(),
  };
  const frozenContexts = { whole: frozenChestContext(0), cracked: frozenChestContext(1), low: frozenChestContext(2) };
  const lockedTexture = pictureTexture(lockedPresentArt());
  const keyTexture = pictureTexture(keyArt());
  const lockedContext = pixelContext(lockedTexture, 44, 42, 14);
  const keyContext = pixelContext(keyTexture, 28, 14, 0);
  const nothing = new GraphicsContext();
  const enemyContexts = build(ENEMY_DRAWINGS);
  const wolfContexts = build(WOLF_DRAWINGS);
  const daggerElfContexts = build(DAGGER_ELF_DRAWINGS);
  const deerContexts = build(DEER_DRAWINGS);
  const hunterContexts = build(HUNTER_DRAWINGS);
  const shotContexts = build(SHOT_DRAWINGS);
  const itemContexts = {} as Record<ItemId, GraphicsContext>;
  for (const id of ITEM_IDS) itemContexts[id] = spriteContext(ITEM_SPRITES[id]);
  // The units from her centre to the top of her head.
  const herTop = Math.max(...PLAYER_TURNS.map((s) => s.anchorY)) / PLAYER_DETAIL;
  const lookContexts = build(LOOK_DRAWINGS);
  const obstacleContexts = {} as Record<Biome, Partial<Record<ObstacleKind, GraphicsContext>>>;
  for (const b of Object.keys(BIOME_NAMES) as Biome[]) obstacleContexts[b] = build(pick(OBSTACLE_DRAWINGS, b));
  // Drawings that follow a body's radius, made on first use, keyed by kind and whole radius.
  const sized = new Map<string, GraphicsContext>();
  function sizedContext(kind: string, radius: number, make: (r: number) => GraphicsContext): GraphicsContext {
    const r = Math.max(1, Math.round(radius));
    const key = `${kind}:${r}`;
    let c = sized.get(key);
    if (!c) sized.set(key, (c = make(r)));
    return c;
  }
  // The wagons, made on first use, keyed by their place in the tram and the slope of the rails.
  const wagonContexts = new Map<string, GraphicsContext>();
  function wagonDrawing(place: WagonPlace, slopeStep: number): GraphicsContext {
    const key = `${place}:${slopeStep}`;
    let c = wagonContexts.get(key);
    if (!c) {
      c = wagonContext(place, tuning.TRAM_LENGTH, tuning.TRAM_WIDTH, slopeStep / WAGON_SLOPE_STEPS);
      wagonContexts.set(key, c);
    }
    return c;
  }
  // The ground of the level: one texture of the whole tile, repeated and scrolled with the camera.
  const ground = new TilingSprite({ width: GROUND_SIDE, height: GROUND_SIDE });
  const grounds = createGroundSource();
  const water = createWater(GROUND_SIDE);
  let boulderArts: Record<string, BoulderArt> = {};
  let groundBiome: Biome | null = null;
  let groundTexture: Texture | null = null;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const night = createNight(calm);
  /** Shows the ground of the biome's level, one texel for each unit, and drops the texture of the biome before. */
  function setGround(biome: Biome): void {
    const { texels, waves, boulders, night: dark } = grounds.take(biome);
    boulderArts = boulders;
    const next = textureOf(texels, LEVEL_SIZE, LEVEL_SIZE);
    water.show(biome, waves);
    night.show(biome, dark);
    ground.texture = next;
    groundTexture?.destroy(true);
    groundTexture = next;
    groundBiome = biome;
  }
  setGround(state.biome);

  // The thin ice of the lake: one texture of one texel for each unit of the level, shown at
  // nearest scaling over the snow, repeating and moving with the ground tile. Each pixel is
  // drawn from its code. A second texture holds only the pixels that count down, and blinks by
  // its visibility, so the blink needs no upload. After each step, the pixels of the box of
  // changes plus one around it are written, and only their rows are uploaded.
  const iceSprite = new TilingSprite({ width: GROUND_SIDE, height: GROUND_SIDE });
  iceSprite.visible = false;
  const iceBlink = new TilingSprite({ width: GROUND_SIDE, height: GROUND_SIDE });
  iceBlink.visible = false;
  /** The layer that the textures show, or null. */
  let iceShown: IceLayer | null = null;
  let iceTexels: Uint8Array | null = null;
  let blinkTexels: Uint8Array | null = null;
  let iceSource: BufferImageSource | null = null;
  let blinkSource: BufferImageSource | null = null;
  let iceTexture: Texture | null = null;
  let blinkTexture: Texture | null = null;
  /** The rows written since the last upload: 1 for a row to upload. `iceRowsDirty` is false when none waits. */
  const iceRows = new Uint8Array(LEVEL_SIZE);
  let iceRowsDirty = false;

  /** Writes a premultiplied pixel of a color and an alpha. */
  function texel(buf: Uint8Array, at: number, color: number, a: number): void {
    const k = a / 255;
    buf[at] = Math.round(((color >> 16) & 255) * k);
    buf[at + 1] = Math.round(((color >> 8) & 255) * k);
    buf[at + 2] = Math.round((color & 255) * k);
    buf[at + 3] = a;
  }
  /** Whether the pixel is a crack that shows at its code. Cracks of pixels that count down all show. */
  function crackShows(codes: Uint8Array, x: number, y: number): boolean {
    const code = codes[mod(y, LEVEL_SIZE) * LEVEL_SIZE + mod(x, LEVEL_SIZE)]!;
    if (code < ICE_THIN_MIN || code > ICE_FALLING_MAX) return false;
    const t = crackThreshold(x, y);
    return t > 0 && (code >= ICE_FALLING_MIN || code >= t);
  }
  function brokenAt(codes: Uint8Array, x: number, y: number): boolean {
    return codes[mod(y, LEVEL_SIZE) * LEVEL_SIZE + mod(x, LEVEL_SIZE)] === ICE_BROKEN;
  }

  /** Writes the pixel at (x, y), which wraps at the edges of the level, from its code and its neighbours. */
  function paintIce(codes: Uint8Array, x: number, y: number): void {
    const px = mod(x, LEVEL_SIZE);
    const py = mod(y, LEVEL_SIZE);
    const o = (py * LEVEL_SIZE + px) * 4;
    const code = codes[py * LEVEL_SIZE + px]!;
    const base = iceTexels!;
    const blink = blinkTexels!;
    let a = 0;
    let color = 0;
    let b = 0;
    if (code === ICE_BROKEN) {
      const rim = !brokenAt(codes, px - 1, py) || !brokenAt(codes, px + 1, py) || !brokenAt(codes, px, py - 1) || !brokenAt(codes, px, py + 1);
      color = rim ? ICE_LAYER_COLORS.rim : ICE_LAYER_COLORS.water;
      a = 255;
    } else if (code >= ICE_THIN_MIN && code <= ICE_FALLING_MAX) {
      const falling = code >= ICE_FALLING_MIN;
      if (crackShows(codes, px, py)) {
        color = ICE_LAYER_COLORS.crack;
        a = 255;
      } else if (crackShows(codes, px, py - 1) || crackShows(codes, px - 1, py)) {
        // The light pixel beside a crack, for depth.
        color = ICE_LAYER_COLORS.edge;
        a = 150;
      } else if (falling) {
        color = ICE_LAYER_COLORS.tint;
        a = 120;
      } else if (code > 100) {
        color = ICE_LAYER_COLORS.tint;
        a = Math.round(((code - 100) / 100) * 90);
      }
      if (falling) b = 130;
    }
    if (a === 0) base.fill(0, o, o + 4);
    else texel(base, o, color, a);
    if (b === 0) blink.fill(0, o, o + 4);
    else texel(blink, o, ICE_LAYER_COLORS.falling, b);
  }

  /** Shows the layer of a new stage, or hides it, and frees the textures of the one before. */
  function setIce(ice: IceLayer | null): void {
    iceShown = ice;
    iceRowsDirty = false;
    iceRows.fill(0);
    const oldBase = iceTexture;
    const oldBlink = blinkTexture;
    iceTexture = blinkTexture = null;
    iceSource = blinkSource = null;
    iceSprite.texture = iceBlink.texture = Texture.EMPTY;
    iceSprite.visible = iceBlink.visible = false;
    oldBase?.destroy(true);
    oldBlink?.destroy(true);
    if (ice === null) return;
    // A new layer is all 0 (not looked at): both textures start clear.
    iceTexels ??= new Uint8Array(LEVEL_SIZE * LEVEL_SIZE * 4);
    blinkTexels ??= new Uint8Array(LEVEL_SIZE * LEVEL_SIZE * 4);
    iceTexels.fill(0);
    blinkTexels.fill(0);
    const make = (resource: Uint8Array) =>
      new BufferImageSource({
        resource,
        width: LEVEL_SIZE,
        height: LEVEL_SIZE,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
        scaleMode: 'nearest',
      });
    iceSource = make(iceTexels);
    blinkSource = make(blinkTexels);
    iceTexture = new Texture({ source: iceSource });
    blinkTexture = new Texture({ source: blinkSource });
    iceSprite.texture = iceTexture;
    iceBlink.texture = blinkTexture;
    iceSprite.visible = true;
  }

  /** Writes the boxes of changes of the last step, and 1 pixel around each (it wraps at the edges), into the buffers. Runs after each step. */
  function syncIce(): void {
    const ice = state.ice;
    if (ice !== iceShown) setIce(ice);
    if (ice === null) return;
    const c = ice.changed;
    for (let i = 0; i < ice.changedCount; i++) {
      const x0 = c[i * 4]! - 1;
      const y0 = c[i * 4 + 1]! - 1;
      const x1 = c[i * 4 + 2]! + 1;
      const y1 = c[i * 4 + 3]! + 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) paintIce(ice.codes, x, y);
        iceRows[mod(y, LEVEL_SIZE)] = 1;
      }
      iceRowsDirty = true;
    }
  }

  /** Uploads the rows written since the last upload, one run of rows at a time, once in a frame, and nothing when none changed. */
  function uploadIce(): void {
    if (!iceRowsDirty || !iceSource || !blinkSource) return;
    for (let y = 0; y < LEVEL_SIZE; y++) {
      if (iceRows[y] === 0) continue;
      let end = y;
      while (end + 1 < LEVEL_SIZE && iceRows[end + 1] === 1) end++;
      iceSource.update(y * LEVEL_SIZE, (end + 1) * LEVEL_SIZE);
      blinkSource.update(y * LEVEL_SIZE, (end + 1) * LEVEL_SIZE);
      iceRows.fill(0, y, end + 1);
      y = end;
    }
    iceRowsDirty = false;
  }

  const world = new Container();
  const bodies = new Container({ sortableChildren: true });
  const balls = new Container();
  const treats = new Container();
  const zones = new Container();
  // The nails stand, so they lie over the zones that are flat.
  const nails = new Container();
  const shots = new Container();
  // The dash trail, the push ring, the portal, the zones, the warning marks, and the treats lie
  // on the ground, under the bodies.
  const trail = new Graphics();
  const burst = new Graphics();
  // The strings of lights round the frozen presents.
  const thaw = new Graphics();
  const marks = new Graphics();
  // The revive flash and her protection ring sit over the bodies.
  const shield = new Graphics();
  // The ring that fills with the charge of a curl.
  const charge = new Graphics();
  // Flat parts (rise 0) lie under everything; the puffs of broken obstacles over the bodies.
  const patches = new Container();
  // Roofs that she walks under lie over the bodies.
  const roofs = new Container();
  const puffs = new Graphics();
  // The scorch marks of pumps that went off lie on the ground; the flashes of blasts and the
  // lights of hit pumps over the roofs.
  const scorches = new Container();
  const flashes = new Graphics();
  // The chain of Krampus, over the bodies.
  const chain = new Graphics();
  const glows = new Container();
  const effects = createEffects(state, bodies, calm);
  const surge = createSurge(bodies, calm);
  const warp = createWarp(calm);
  const portalView = createPortalView(calm);
  const hail = createHail(calm);
  const bossView = createBossView(state, bodies, calm, effects);
  const shrineView = createShrineView(state, bodies, calm, effects.spray);
  patches.addChild(water.fountains);
  world.addChild(patches, iceSprite, iceBlink, scorches, night.ground, effects.ground, trail, surge.wave, burst, portalView.layer, thaw, shrineView.ground, hail.ground, zones, nails, marks, bossView.ground, treats, bodies, glows, night.air, chain, hail.air, roofs, flashes, puffs, shrineView.air, balls, shots, bossView.air, shield, charge, surge.front, effects.air);
  const player = new Graphics(turnContexts[0]);
  bodies.addChild(player);
  const enemyPool: Graphics[] = [];
  const enemyOwners: number[] = [];
  const deerPool: Graphics[] = [];
  const ballPool: Graphics[] = [];
  const chestPool: Graphics[] = [];
  const treatPool: Graphics[] = [];
  const zonePool: Graphics[] = [];
  const nailPool: Graphics[] = [];
  const shotPool: Graphics[] = [];
  const carPool: Graphics[] = [];
  const tramPool: Graphics[] = [];
  const scorchPool: Graphics[] = [];
  const obstaclePool: Graphics[] = [];
  // The parts in view, in three groups: flat ones lie on the ground, standing ones are sorted
  // with the bodies, roofs are over them. `parts` holds copies that the group owns (the lookup's
  // list is shared); `shown` is the first `count` of them.
  const partGroups = [patches, bodies, roofs].map((parent) => ({
    parent,
    pool: [] as Graphics[],
    parts: [] as Part[],
    shown: [] as Part[],
  }));
  const [, standingParts, roofParts] = partGroups;
  const partContexts = new Map<string, GraphicsContext>();
  const partKey = (p: Part) => `${p.kind}:${p.halfW}:${p.halfH}:${p.rise}:${p.style}`;
  function contextOfPart(p: Part): GraphicsContext {
    const lit = night.part(p);
    if (lit) return lit;
    const key = partKey(p);
    let c = partContexts.get(key);
    if (!c) partContexts.set(key, (c = partContext(p.kind, p.halfW, p.halfH, p.rise, p.style)));
    return c;
  }
  // The halos of the Christmas lights, over the bodies: for each standing part in view that has
  // lights, its place in `standingParts`, its style, and one drawing for each of the two phases of the twinkle.
  const glowPool: Graphics[] = [];
  const glowing: { at: number; style: number; pair: [GraphicsContext, GraphicsContext] }[] = [];
  const glowContexts = new Map<string, [GraphicsContext, GraphicsContext] | null>();
  function glowOf(p: Part): [GraphicsContext, GraphicsContext] | null {
    const key = partKey(p);
    let pair = glowContexts.get(key);
    if (pair === undefined) {
      const [first, second] = [glowContext(p, 0), glowContext(p, 1)];
      pair = first && second ? [first, second] : null;
      glowContexts.set(key, pair);
    }
    return pair;
  }
  /** Which bulbs of a part are bright now. The homes don't change all at once. */
  const phaseOf = (style: number) => (calm ? 0 : Math.floor(state.time / TWINKLE_SECONDS + style * 0.37) % 2);

  // The boulders of each biome that she has seen, by biome and `boulderKey`, and their textures.
  const boulderContexts = new Map<string, GraphicsContext>();
  const boulderTextures: Texture[] = [];
  function contextOfObstacle(o: Obstacle): GraphicsContext {
    if (o.look === 'tree' && night.on()) return night.tree;
    if (o.look) return pick(lookContexts, o.look);
    const boulder = boulderOf(state.biome, o);
    if (!boulder) return pick(pick(obstacleContexts, state.biome) as Record<ObstacleKind, GraphicsContext>, o.kind);
    const key = `${state.biome}:${boulderKey(boulder)}`;
    let c = boulderContexts.get(key);
    if (!c) {
      const drawn = boulderArts[boulderKey(boulder)] ?? boulderArt(state.biome, boulder.kind, boulder.shape);
      const texture = pictureTexture(drawn.art);
      boulderTextures.push(texture);
      boulderContexts.set(key, (c = boulderContext(boulder.kind, drawn, texture)));
    }
    return c;
  }

  /** Draws every building and boulder of the biome ahead of time, so that none is drawn first in the middle of play. */
  function prepareParts(biome: Biome): void {
    levelOf({ biome }).parts.forEach((p) => {
      contextOfPart(p);
      glowOf(p);
    });
    levelOf({ biome }).obstacles.forEach(contextOfObstacle);
  }
  prepareParts(state.biome);

  /** The biome whose buildings are being drawn ahead, and those that are still to do. */
  let aheadBiome: Biome | null = null;
  let aheadParts: Part[] = [];
  /** Draws one building of the next stage while this one plays. All of them at once would hold up her arrival. */
  function prepareNext(): void {
    const next = grounds.ready();
    if (next !== aheadBiome) {
      aheadBiome = next;
      const level = next && levelOf({ biome: next });
      // At night each building has a picture of its own, which the worker draws.
      aheadParts = level && !level.night ? [...level.parts] : [];
    }
    for (let p = aheadParts.pop(); p; p = aheadParts.pop()) {
      const key = partKey(p);
      if (partContexts.has(key) && glowContexts.has(key)) continue;
      contextOfPart(p);
      glowOf(p);
      return;
    }
  }

  /** The drawing of a deer: it runs, or it grazes and lifts its head now and then. */
  function deerDrawing(deer: Deer): GraphicsContext {
    if (deer.runTimer > 0) return Math.floor(state.time * DEER_RUN_RATE + deer.id / 2) % 2 === 0 ? deerContexts.runA : deerContexts.runB;
    return (state.time / DEER_LOOK_SECONDS + deer.id * 0.37) % 1 < 0.35 ? deerContexts.stand : deerContexts.graze;
  }

  /** The clock of the walk of an enemy. A dazed one holds still. */
  function poseTime(e: GameState['enemies'][number]): number {
    return e.stun ? 0 : state.time;
  }

  /** The pose of a hunter of a map, by what it does. */
  function mapHunterPose(e: GameState['enemies'][number], h: HunterPhase): MapHunterPose {
    const step = Math.floor(poseTime(e) * HUNTER_STEP_RATE) % 2 === 0 ? 'A' : 'B';
    if (h.state === 'rest') return 'Rest';
    if (e.stun) return step;
    if (h.state === 'act') return 'Act';
    if (h.state === 'ready') return Math.floor(h.time * 14) % 2 === 0 ? 'Warns' : 'Act';
    if (e.kind === 'oldFir' && h.aimed) return 'Act';
    if (e.kind === 'nutcracker' && h.wait > tuning.NUTCRACKER.interval - 0.3) return 'Act';
    if (e.kind === 'finalNotice' && step === 'A' && noticeSpeed(h) > 1.1) return 'Act';
    return step;
  }

  function mapHunterDrawing(kind: MapHunterKind, pose: MapHunterPose): GraphicsContext {
    return sizedContext(`${kind}${pose}`, 1, () => mapHunterContext(kind, pose));
  }

  /** The drawing of a hunter, by what it does. */
  function hunterDrawing(e: GameState['enemies'][number], h: HunterPhase): GraphicsContext {
    const c = hunterContexts;
    const first = Math.floor(poseTime(e) * HUNTER_STEP_RATE) % 2 === 0;
    if (e.kind === 'tinselSnake') return h.state === 'wrap' ? (first ? c.wrapA : c.wrapB) : first ? c.snakeA : c.snakeB;
    if (e.kind === 'krampus') {
      if (h.state === 'ready') return c.krampusReady;
      if (h.state === 'chain' || h.state === 'pull') return c.krampusChain;
      return h.state === 'stalk' && first ? c.krampusB : c.krampusA;
    }
    if (e.kind !== 'yuleCat') return mapHunterDrawing(e.kind as MapHunterKind, mapHunterPose(e, h));
    if (h.state === 'ready') return h.aimed && Math.floor(h.time * 20) % 2 === 0 ? c.catWarns : c.catReady;
    if (h.state === 'pounce') return c.catPounce;
    if (h.state === 'sniff' || h.state === 'rest') return c.catSit;
    return first ? c.catA : c.catB;
  }

  /** The drawing of an enemy: a hunter, a wolf, and a dagger elf by what they do, any other by its kind. */
  function enemyContext(e: GameState['enemies'][number]): GraphicsContext {
    if (e.hunt) return hunterDrawing(e, e.hunt);
    if (e.stab) {
      if (e.stab.state !== 'run') return daggerElfContexts[e.stab.state];
      return Math.floor(state.time * WOLF_RUN_RATE + e.id / 2) % 2 === 0 ? daggerElfContexts.runA : daggerElfContexts.runB;
    }
    // Its own view draws a boss.
    if (e.boss) return nothing;
    if (!e.wolf) return pick(enemyContexts, e.kind as Exclude<EnemyKind, HunterKind | 'boss'>);
    const w = e.wolf;
    // A wolf that gets ready blinks, faster toward the leap.
    if (w.state === 'ready') return Math.floor(w.time * (6 + 14 * w.time) * 2) % 2 === 0 ? wolfContexts.warns : wolfContexts.ready;
    if (w.state !== 'run') return wolfContexts[w.state];
    return Math.floor(state.time * WOLF_RUN_RATE + e.id / 2) % 2 === 0 ? wolfContexts.runA : wolfContexts.runB;
  }

  const health = new Graphics();
  const pips = new Graphics();
  // The countdown and the bar of the stage.
  const stage = new Graphics();
  // `?fps=1`: the frame rate and the longest frame of the last second, under the countdown.
  const fpsTag = createHudText();
  const clockText = createHudText();
  // The number of dash charges, when they are too many for a row of pips.
  const pipText = createHudText();
  const bannerLines = createHudText();
  // The golden keys that she holds, beside the dash pips.
  const keyIcon = new Graphics({ context: keyContext, visible: false });
  const keyText = createHudText();
  const hudTexts = [clockText, fpsTag, pipText, keyText, bossView.name, bannerLines];
  // Two bars in a ring, drawn once; `layout` places it.
  const pauseButton = new Graphics();
  pauseButton.circle(0, 0, PAUSE_RADIUS).fill({ color: COLORS.banner, alpha: 0.8 });
  pauseButton.circle(0, 0, PAUSE_RADIUS).stroke({ width: 1, color: COLORS.outline, alpha: 0.6 });
  pauseButton.rect(-2, -2, 1, 5).rect(1, -2, 1, 5).fill(COLORS.white);
  // The red over the field after a heavy hit, under the HUD. It multiplies, like a red filter.
  const redScreen = new Graphics({ visible: false });
  redScreen.rect(0, 0, tuning.MAX_VIEW_LONG, tuning.MAX_VIEW_LONG).fill(COLORS.warn);
  redScreen.blendMode = 'multiply';
  const banner = new Container({ visible: false });
  const bannerIcon = banner.addChild(new Graphics({ context: itemContexts.mocha, visible: false }));
  // The confetti and the stars round the banner of an item, under the rest of the HUD.
  const sparkle = new Graphics({ visible: false });
  const arrows = new Container();
  const arrowPool: Graphics[] = [];
  const portalArrow = arrows.addChild(new Graphics({ context: contexts.portalArrow, visible: false }));
  const hunterArrows = arrows.addChild(new Container());
  const hunterArrowPool: Graphics[] = [];
  let hunterArrowsShown = 0;
  const shrineArrows = { survival: arrows.addChild(new Graphics({ context: contexts.survivalArrow, visible: false })), battle: arrows.addChild(new Graphics({ context: contexts.battleArrow, visible: false })) };
  const stick = new Container({ visible: false });
  const knob = new Graphics(contexts.stickKnob);
  stick.addChild(new Graphics(contexts.stickBase), knob);
  app.stage.addChild(
    water.waves,
    ground,
    world,
    warp.layer,
    redScreen,
    sparkle,
    arrows,
    health,
    pips,
    keyIcon,
    bossView.bar,
    stage,
    pauseButton,
    banner,
    stick,
  );
  // Contexts these graphics own. `destroy({ children: true })` keeps owned contexts, so the
  // teardown frees them itself.
  const ownedContexts = [trail, burst, thaw, chain, marks, shield, charge, puffs, flashes, health, pips, stage, pauseButton, redScreen, sparkle].map(
    (g) => g.context,
  );

  // Positions before the latest step, keyed by body id, for drawing between steps.
  const prevX = new Map<number, number>();
  const prevY = new Map<number, number>();
  const lerped = { x: 0, y: 0 };

  function snapshot(): void {
    prevX.clear();
    prevY.clear();
    const keep = (b: { id: number; x: number; y: number }) => {
      prevX.set(b.id, b.x);
      prevY.set(b.id, b.y);
    };
    keep(state.player);
    state.enemies.forEach(keep);
    state.deer.forEach(keep);
    state.snowballs.forEach(keep);
    state.shots.forEach(keep);
    state.cars.forEach(keep);
    state.treats.forEach(keep);
    state.bullets.forEach(keep);
  }

  /** Sets `lerped` to the body's position `alpha` of the way from its previous step. */
  function lerp(id: number, x: number, y: number, alpha: number): typeof lerped {
    return interpolate(lerped, prevX.get(id), prevY.get(id), x, y, alpha, SNAP_DISTANCE);
  }

  // One read per frame. Held values repeat in every step; a dash goes to the first step only.
  let lastInput: Input = idleInput();
  // `step` clears its events, so the events of every step in a frame move here until drawn.
  // Events pushed between steps, for example by a test, move here at the next update.
  const frameEvents: GameEvent[] = [];
  let lastEvents: GameEvent[] = [];
  /** True from the step in which she goes through the portal until the next draw. */
  let arriving = false;
  function takeEvents(): void {
    frameEvents.push(...state.events);
    if (state.events.some((e) => e.type === 'stageStarted')) arriving = true;
    state.events.length = 0;
  }
  /** Until this clock time, ms, the staged scene holds still: no step runs. */
  let heldUntil = -Infinity;
  function update(steps: number): void {
    // Half the view goes with every step, so hail lands inside the screen. Rounded down, less 1 for the
    // rounding of what is drawn.
    const held = { ...controls.read(), viewHalfW: Math.floor(viewW / 2) - 1, viewHalfH: Math.floor(viewH / 2) - 1 };
    takeEvents();
    // The new level waits until the whirl covers the view. A dash pressed in it is dropped, so that a
    // dash into the portal does not come again where she lands.
    if (performance.now() < heldUntil || arriving || warp.entering()) {
      snapshot();
      strode = -1;
      return;
    }
    for (let i = 0; i < steps && state.phase === 'playing'; i++) {
      if (i === steps - 1) snapshot();
      lastInput = i === 0 ? held : { ...held, dash: false };
      const { x, y } = state.player;
      step(state, lastInput, STEP);
      stride(x, y);
      syncIce();
      const lapOne = finishedLapOne();
      takeEvents();
      if (lapOne) {
        reachLapOne();
        break;
      }
      meetHunter();
      if (paused || arriving) break;
    }
  }

  /** The units of her run so far, or -1 while she does not run. */
  let strode = -1;
  /**
   * Counts the way that she ran in the last step, from where she was before it. She runs only on her
   * own legs: not in a dash, in a slide or a drift on the ice, in a curl, or against a wall.
   */
  function stride(fromX: number, fromY: number): void {
    const p = state.player;
    const way = Math.hypot(p.x - fromX, p.y - fromY);
    const walks = Math.hypot(lastInput.moveX, lastInput.moveY) > 1e-6 || p.coastX !== 0 || p.coastY !== 0;
    const runs = walks && !p.curled && p.dashTimer <= 0 && p.slideTimer <= 0 && way > 0.01 && way < SNAP_DISTANCE;
    strode = runs ? Math.max(strode, 0) + way : -1;
  }

  /** Whether the events of the last step end lap 1. */
  function finishedLapOne(): boolean {
    for (const e of state.events) if (e.type === 'lapCompleted' && e.lap === 1) return true;
    return false;
  }

  /** The hunters that have been in view in this run. */
  const met = new Set<HunterKind>();
  /** Reports a hunter once the middle of its body is well inside the view. */
  function meetHunter(): void {
    if (state.phase !== 'playing') return;
    for (const { kind, x, y } of state.enemies) {
      if (!isHunter(kind) || met.has(kind)) continue;
      if (Math.abs(x - state.player.x) > viewW / 2 - MEET_INSET || Math.abs(y - state.player.y) > viewH / 2 - MEET_INSET) continue;
      met.add(kind);
      options.onHunter?.(kind);
      return;
    }
  }

  let lapOneReached = false;
  /** The end of lap 1: the run holds still at once, and the engine reports it once. */
  function reachLapOne(): void {
    if (lapOneReached || reported) return;
    lapOneReached = true;
    setPaused(true);
    options.onLapOne?.();
  }

  let paused = false;
  let reported = false;
  function setPaused(next: boolean): void {
    if (next === paused || reported) return;
    paused = next;
    // A menu does not wait for the whirl: the new level and what she took show at once.
    if (next && warp.entering()) warp.stop();
    controls.setPaused(next);
    loop.hold(next);
    // No frame comes in a pause, so this one shows the field at rest, without the banner.
    if (next) {
      dirty = true;
      draw(lastAlpha, 0, performance.now());
    }
  }

  function result(): RunResult {
    return { time: state.time, defeated: state.defeated, lap: state.lap };
  }

  /** How the run stands, for the pause menu. */
  function status(): RunStatus {
    return { ...result(), items: { ...state.items }, revivesLeft: state.stats.revivesLeft };
  }

  /** Reports the end of the run, once. */
  function report(): void {
    if (reported) return;
    reported = true;
    loop.stop();
    sounds.play('over');
    onOver(result());
  }

  /**
   * A page hidden before the end is reported keeps its progress, also in the moment after her
   * health reached zero. A run that is still playing holds until the menu resumes it.
   */
  function onVisibility(): void {
    // Only a hidden page silences the sound: the menus of a pause still play their clicks.
    if (document.hidden) sounds.suspend();
    else sounds.resume();
    if (!document.hidden || reported) return;
    const playing = state.phase === 'playing';
    if (playing) setPaused(true);
    options.onProgress?.(result());
    if (playing) options.onPause?.(status());
  }

  const showFps = new URLSearchParams(window.location.search).get('fps') === '1';
  let fpsSince = 0;
  let fpsLast = 0;
  let fpsFrames = 0;
  let fpsLongest = 0;
  let drawing = false;
  let dirty = true;
  let shownHealth = '';
  let shownTime = '';
  const speedTag = speed === 1 ? '' : `X${Number(speed.toFixed(2))}`;
  let shownStick = '';
  let shownPips = '';
  let shownCharge = 0;
  let shownKeys = -1;
  let trailShown = false;
  let burstShown = false;
  let shownStage = '';
  /** Game time of the last new enemy power, for the flash. */
  let poweredAt = -Infinity;
  let shownShield = '';
  let marksShown = false;
  /** Clocks that burst, with the game time of the burst, while their flash shows. */
  let clockFlashes: { x: number; y: number; radius: number; at: number }[] = [];
  /** Obstacles that broke, with the game time of the break, while their puff shows. */
  // `splash` is 0 for a puff, 1 for her fall through the ice, and 2 for a snowman that sinks.
  let puffList: { x: number; y: number; at: number; splash: number }[] = [];
  /** The flashes of blasts, pooled: a slot is free once its flash is over. */
  const blasts = Array.from({ length: BLAST_POOL }, () => ({ x: 0, y: 0, radius: 0, at: -Infinity }));
  let flashesShown = false;
  let puffsShown = false;
  /** The obstacles drawn now, the snow patches near (counted by the debug view; the snow is in the ground tile), and the key of the lookup that found them. */
  let terrainKey = '';
  let shownObstacles: Obstacle[] = [];
  let shownPatches: SnowPatch[] = [];
  let chainShown = false;
  let portalArrowShown: XmasGamePortalArrow | null = null;
  /** Banners waiting, and the title showing with the game time it ends at. */
  // A run opens with the banner of its first biome.
  const bannerQueue: BannerEntry[] = [
    { title: pick(BIOME_NAMES, state.biome), tag: lapTag(state.lap), seconds: BANNER_SECONDS },
  ];
  let bannerText = '';
  let bannerTag = '';
  let bannerSince = 0;
  let bannerUntil = 0;
  let bannerWidth = 0;
  let bannerHeight = 0;
  /** The item of the banner on show, or undefined. */
  let bannerItem: ItemId | undefined;
  /** True for the banner of the open portal. */
  let bannerPortal = false;
  /** Font and sprite pixel sizes that the banner was last drawn at; they follow the view. */
  let bannerSizes = '';
  /** Game time of the last revive, for its flash ring. */
  let revivedAt = -Infinity;
  /** True while the push ring on show is a Ricky & Blue blast. */
  let blastOn = false;
  const shownArrows: XmasGameArrow[] = [];
  /** The side that she faces curled up, 1 right and -1 left, and the entry of `PLAYER_TURNS` that shows. */
  let side = 1;
  let turn = turnOf(-1, state.player.facingX, state.player.facingY);
  // The pause button's centre, base pixels; `layout` sets it.
  let pauseX = 0;
  let pauseY = 0;
  // The left edge and the width of the countdown, base pixels; `layout` sets them.
  let stageX = 0;
  let stageW = 0;
  let lastAlpha = 0;
  const renderTimes: number[] = [];
  const workAt: number[] = [];
  const workMs: number[] = [];

  function draw(alpha: number, steps: number, now: number): void {
    // A host that had no size at the first layout gets its fit at the first frame it has one,
    // so the pause button works without waiting for a resize.
    if (fitted === '') {
      // `layout` redraws at its end; inside a frame that would render twice.
      drawing = true;
      layout();
      drawing = false;
    }
    if (showFps) tickFps(now);
    lastAlpha = alpha;
    const warping = warp.tick(now, paused);
    if (arriving) {
      arriving = false;
      sounds.play('warp');
      const door = portalView.layer;
      // The end of lap 1 pauses the run for the cutscene. Then only the way out shows, after it.
      if (paused || !door.visible) warp.open();
      else warp.enter(player.context, player.x + world.x, player.y + world.y, door.x + world.x, door.y + world.y);
    }
    if (warp.entering()) {
      // Nothing of the new level is drawn yet, so the field stands as she left it.
      player.visible = calm;
      // The call of the portal has done its work, and would lie over the whirl.
      if (bannerPortal) {
        showBanner(false);
        sparkle.visible = false;
      }
      redScreen.alpha = 0;
      redScreen.visible = false;
      warp.draw(viewW, viewH);
      dirty = true;
      app.render();
      return;
    }
    if (warp.on() || warping) dirty = true;
    player.visible = true;
    // Per-step work (counts, facing, tint, HUD) runs only when the state changed.
    const refresh = dirty || steps > 0;
    let changed = refresh;
    dirty = false;
    const p = state.player;
    const at = lerp(p.id, p.x, p.y, alpha);
    const cx = Math.round(at.x);
    const cy = Math.round(at.y);
    // Whole half sizes, so the world and the ground pattern round the same way.
    const halfW = Math.floor(viewW / 2);
    const halfH = Math.floor(viewH / 2);
    // The corner of the view in the world. A heavy hit shakes it, and the HUD stands still.
    if (refresh) readEvents(now);
    // A pause stops the clock of the frames, so it would hold a shake or the red.
    const hit = paused ? { x: 0, y: 0, red: 0 } : effects.hit(now);
    const left = cx - halfW + hit.x;
    const top = cy - halfH + hit.y;
    changed = place(world, -left, -top) || changed;
    ground.tilePosition.x = -mod(left, LEVEL_SIZE);
    ground.tilePosition.y = -mod(top, LEVEL_SIZE);
    if (redScreen.alpha !== hit.red) {
      redScreen.alpha = hit.red;
      redScreen.visible = hit.red > 0;
      changed = true;
    }
    // The ice lies in the world over the snow patches, held still on the screen like the ground.
    iceSprite.position.set(left, top);
    iceBlink.position.set(left, top);
    iceSprite.tilePosition.x = iceBlink.tilePosition.x = ground.tilePosition.x;
    iceSprite.tilePosition.y = iceBlink.tilePosition.y = ground.tilePosition.y;
    // Pixels that count down blink 4 times a second, by the visibility of their own texture.
    iceBlink.visible = iceShown !== null && iceShown.breaking > 0 && Math.floor(state.time * 8) % 2 === 0;
    place(player, cx, cy);
    place(burst, cx, cy);
    place(charge, cx, cy);
    surge.follow(cx, cy, p.y);

    // A new stage brings its ground and water before anything is placed on them.
    if (groundBiome !== state.biome) {
      setGround(state.biome);
      prepareParts(state.biome);
    }
    water.update(state.time, left, top);

    if (refresh) {
      turnHer();
      const run = strode >= 0 ? runContexts[turn] : undefined;
      const upright = run ? run[Math.floor(strode / RUN_FRAME_UNITS) % run.length]! : turnContexts[turn]!;
      const pose = p.curled ? contexts.curled : upright;
      if (player.context !== pose) player.context = pose;
      // A dash stretches her along the ground.
      const dashing = p.dashTimer > 0;
      player.scale.x = (p.curled ? side : 1) * (dashing ? 1.25 : 1);
      player.scale.y = dashing ? 0.85 : 1;
      const landing = warp.landing();
      player.scale.x *= landing;
      player.scale.y *= landing;
      player.zIndex = p.y;
      // Flicker red while she takes damage.
      player.tint = p.hurtTimer > 0 && Math.floor(state.time * 12) % 2 === 0 ? COLORS.hurt : night.tint(cx, cy);
      // She blinks while the revive protects her.
      player.alpha = state.protectionTimer > 0 && Math.floor(state.time * 10) % 2 === 0 ? 0.5 : 1;
      drawBurst();
      drawShield();
      drawCharge();
      uploadIce();
      keepGraphics(enemyPool, enemyOwners, state.enemies);
      fillKinds(enemyPool, bodies, state.enemies, enemyContext);
      fillKinds(deerPool, bodies, state.deer, deerDrawing);
      effects.refresh();
      fillKinds(shotPool, shots, state.shots, (s) => pick(shotContexts, s.kind));
      drawTerrain(cx, cy, halfW, halfH);
      drawPuffs();
      shrineView.refresh();
      bossView.refresh();
      hail.update(state.zones, state.time);
      const shownZones = state.zones.flatMap((z) => (z.kind === 'hail' || z.kind === 'nail' ? [] : [{ ...z, kind: z.kind }]));
      fillKinds(zonePool, zones, shownZones, (z) => sizedContext(z.kind, z.radius, pick(ZONE_DRAWINGS, z.kind)));
      // From the back to the front, so that a near nail covers one behind it.
      const standing = state.zones.filter((z) => z.kind === 'nail').sort((a, b) => a.y - b.y);
      fillKinds(nailPool, nails, standing, (z) => nailDrawings[nailFrame(z.id, state.time, calm)]);
      fillKinds(carPool, bodies, state.cars, (c) => sizedContext('car', c.radius, carContext));
      const door = state.portal;
      portalView.update(door, state.time, door !== null && Math.abs(door.x - cx) < halfW + GLOW_REACH + 4 && Math.abs(door.y - cy) < halfH + GLOW_REACH + 4);
      shownZones.forEach((z, i) => place(zonePool[i], z.x, z.y));
      standing.forEach((z, i) => place(nailPool[i], z.x, z.y));
      // A car shows only its line while it warns.
      state.cars.forEach((c, i) => {
        const g = carPool[i];
        g.visible = c.warn <= 0;
        // Turned to its direction of travel, and mirrored when it heads left so it stays upright.
        const angle = Math.atan2(c.vy, c.vx);
        g.rotation = angle;
        g.scale.y = Math.cos(angle) < -1e-6 ? -1 : 1;
        g.zIndex = c.y;
      });
      drawMarks();
      drawTrams();
      night.update(state.time, cx, cy, Math.max(halfW, halfH), shownObstacles, state.trams.filter((t) => t.active).map((t) => t.wagons));
      drawPumps();
      drawChain();
      fillKinds(ballPool, balls, state.snowballs, (b) => effects.ballContext(b.id, state.time) ?? contexts.snowball);
      fillKinds(chestPool, bodies, state.chests, chestDrawing);
      drawThaw();
      fillKinds(treatPool, treats, state.treats, (t) => heartContexts[treatFrame(t.id, state.time, calm)]);
      state.chests.forEach((c, i) => {
        place(chestPool[i], c.x, c.y);
        chestPool[i].zIndex = c.y;
      });
      drawHud();
      drawBanner();
      surge.draw(state.time);
      warp.draw(viewW, viewH);
    }
    changed = drawArrows(cx, cy, halfW, halfH) || changed;

    changed = bossView.follow((b) => lerp(b.id, b.x, b.y, alpha)) || changed;
    state.enemies.forEach((e, i) => {
      const g = enemyPool[i];
      const pos = lerp(e.id, e.x, e.y, alpha);
      const lift = e.hunt ? Math.round(e.hunt.lift * CAT_JUMP) : 0;
      changed = place(g, pos.x, pos.y - lift) || changed;
      // The syringe and the shadow of the pike point the way they go, and stay upright.
      const turns = e.kind === 'fluShot' || (e.kind === 'icePike' && e.hunt?.state !== 'rest');
      const top = turns ? -e.radius - 6 : e.boss ? -40 : spriteTop(g.context);
      changed = effects.follow(i, pos.x, pos.y - lift, pos.y - lift + top) || changed;
      if (refresh) {
        const left = e.facingX < 0;
        g.rotation = turns ? Math.atan2(e.facingY, e.facingX) : 0;
        const size = e.elite ? tuning.ELITE_SIZE : 1;
        g.scale.x = left && !turns ? -size : size;
        g.scale.y = left && turns ? -size : size;
        // In a jump the cat is in front of the wall or the tree below it, and so are those that fly.
        const flies = lift > 0 || (e.hunt !== undefined && !WALKS_BELOW.has(e.kind) && passesOver(e.kind));
        g.zIndex = e.y + (flies ? CAT_JUMP_FRONT : 0);
        g.tint = e.hitTimer > 0 ? COLORS.hit : night.tint(pos.x, pos.y);
        if (e.hitTimer <= 0 && state.time - poweredAt < POWER_FLASH) g.tint = COLORS.warn;
      }
    });
    state.deer.forEach((d, i) => {
      const g = deerPool[i];
      const pos = lerp(d.id, d.x, d.y, alpha);
      changed = place(g, pos.x, pos.y) || changed;
      if (!refresh) return;
      g.scale.x = d.dirX < 0 ? -1 : 1;
      g.zIndex = d.y;
    });
    state.snowballs.forEach((b, i) => {
      const pos = lerp(b.id, b.x, b.y, alpha);
      changed = place(ballPool[i], pos.x, pos.y) || changed;
    });
    state.shots.forEach((s, i) => {
      const pos = lerp(s.id, s.x, s.y, alpha);
      changed = place(shotPool[i], pos.x, pos.y) || changed;
    });
    state.cars.forEach((c, i) => {
      const pos = lerp(c.id, c.x, c.y, alpha);
      changed = place(carPool[i], pos.x, pos.y) || changed;
    });
    state.treats.forEach((t, i) => {
      const pos = lerp(t.id, t.x, t.y, alpha);
      changed = place(treatPool[i], pos.x, pos.y) || changed;
    });

    // Fading puffs behind her while she dashes.
    if (p.dashTimer > 0 || trailShown) {
      trail.clear();
      trailShown = p.dashTimer > 0;
      if (trailShown) {
        for (let k = 1; k <= 3; k++) {
          trail
            .circle(Math.round(cx - p.facingX * k * 5), Math.round(cy - p.facingY * k * 5), 4 - k)
            .fill({ color: COLORS.white, alpha: 0.9 - k * 0.2 })
            .stroke({ width: 1, color: COLORS.outline, alpha: 0.35 - k * 0.08 });
        }
      }
      changed = true;
    }

    const moveKey = stickKey(controls.stick(), stick, knob, screenFit);
    if (moveKey !== shownStick) {
      shownStick = moveKey;
      stick.visible = moveKey !== '';
      changed = true;
    }

    // Not in a frame that is late already.
    if (steps > 0 && steps <= 2) prepareNext();

    if (!changed) return;
    app.render();
    renderTimes.push(now);
    while (renderTimes.length > 0 && now - renderTimes[0] > FPS_WINDOW_MS) renderTimes.shift();
  }

  /**
   * Adds a banner to the queue, at the front or the back. A full queue drops its oldest item
   * banner; when it holds none, a new item banner is dropped instead, and any other new banner
   * takes the place of the banner at the front of the queue.
   */
  function queueBanner(entry: BannerEntry, front: boolean): void {
    if (bannerQueue.length >= BANNER_QUEUE_MAX) {
      const oldest = bannerQueue.findIndex((b) => b.item !== undefined);
      if (oldest >= 0) bannerQueue.splice(oldest, 1);
      else if (entry.item) return;
      else bannerQueue.shift();
    }
    if (front) bannerQueue.unshift(entry);
    else bannerQueue.push(entry);
  }

  /** An item that she picks up: its banner waits its turn, and the power surges round her at once. */
  function pickUp(item: ItemId): void {
    queueBanner(itemBanner(item, BANNER_SECONDS), false);
    // After a portal the surge waits until she has landed.
    surge.start(ITEMS[item].tier, warp.on() ? LANDING_SECONDS : 0);
  }

  /** Turns her to the cardinal direction closest to where she faces. */
  function turnHer(): void {
    const p = state.player;
    turn = turnOf(turn, p.facingX, p.facingY);
    if (p.facingX > FACE_TURN) side = 1;
    else if (p.facingX < -FACE_TURN) side = -1;
  }

  /** Takes the events of the steps since the last draw. */
  function readEvents(now: number): void {
    lastEvents = frameEvents.splice(0);
    effects.read(lastEvents, now);
    shrineView.read(lastEvents);
    bossView.read(lastEvents, now);
    // A new biome, an open portal, and a new enemy power jump ahead of the item banners that wait; the banner on
    // show finishes first, but the open portal takes its place at once, and goes when she is through. The name of the biome goes before the item that the portal gave.
    const first: BannerEntry[] = [];
    for (const e of lastEvents) {
      if (e.type === 'stageStarted') {
        if (bannerPortal) bannerText = '';
        // She can stand on the spot as the portal opens, and is through at once.
        if (first[0]?.portal) first.shift();
        first.push({ title: pick(BIOME_NAMES, e.biome), tag: lapTag(e.lap), seconds: BANNER_SECONDS });
      } else if (e.type === 'portalOpened') {
        bannerText = '';
        first.unshift({ ...PORTAL_BANNER, seconds: PORTAL_SECONDS, portal: true });
      } else if (e.type === 'hunterComing') first.push(hunterBanner(e.kind, e.elite));
      else if (e.type === 'bossComing') {
        bannerText = '';
        first.unshift({ ...BOSS_NAMES[e.kind], seconds: tuning.BOSS_WARN });
      } else if (e.type === 'shrineWoke' && e.kind === 'survival') first.push({ title: 'HOLD OUT', tag: `${tuning.SHRINE_SECONDS} SECONDS`, seconds: BANNER_SECONDS });
      else if (e.type === 'keyFound') first.push({ title: 'GOLDEN KEY', tag: 'OPENS A LOCKED PRESENT', seconds: BANNER_SECONDS });
      else if (e.type === 'keyMissing') first.push({ title: 'LOCKED', tag: 'A SHRINE HAS THE KEY', seconds: BANNER_SHORT });
      else if (e.type === 'enemiesPowered') {
        first.push({ ...POWER_BANNERS[e.level], seconds: BANNER_SECONDS });
        poweredAt = state.time;
      }
    }
    for (let i = first.length - 1; i >= 0; i--) queueBanner(first[i], true);
    for (const e of lastEvents) {
      // The sound of the passage came at its start.
      const sound = e.type === 'stageStarted' ? null : soundOf(e);
      if (sound) sounds.play(sound);
      if (e.type === 'itemFound') {
        pickUp(e.item);
        options.onItem?.(e.item);
      } else if (e.type === 'stageStarted') {
        // Giving the item may already have sent `itemFound`; its banner shows once.
        const found = lastEvents.some((f) => f.type === 'itemFound' && f.item === e.item);
        if (!found) pickUp(e.item);
      } else if (e.type === 'clockBurst') clockFlashes.push({ x: e.x, y: e.y, radius: e.radius, at: state.time });
      else if (e.type === 'hunterStrike') clockFlashes.push({ x: e.x, y: e.y, radius: e.radius, at: state.time });
      else if (e.type === 'revived') revivedAt = state.time;
      else if (e.type === 'obstacleBroken') puffList.push({ x: e.x, y: e.y, at: state.time, splash: 0 });
      else if (e.type === 'hunterLeft') puffList.push({ x: e.x, y: e.y, at: state.time, splash: 0 });
      else if (e.type === 'fellThroughIce') puffList.push({ x: e.x, y: e.y, at: state.time, splash: 1 });
      else if (e.type === 'enemySank') puffList.push({ x: e.x, y: e.y, at: state.time, splash: 2 });
      else if (e.type === 'pumpBlast') addBlast(e.x, e.y, e.radius, state.time);
      else if (e.type === 'blast') blastOn = true;
    }
  }

  /**
   * The obstacles around the view, and the snow patches that the debug view counts. The lookup runs again only when she
   * crosses a block of `TERRAIN_BLOCK`, or the biome, the clear start, or the broken list
   * changes; a broken obstacle is gone at once. Each frame only sets the see-through of the
   * tall solids and large boulders in view.
   */
  function drawTerrain(cx: number, cy: number, halfW: number, halfH: number): void {
    const p = state.player;
    const bx = Math.floor(cx / TERRAIN_BLOCK);
    const by = Math.floor(cy / TERRAIN_BLOCK);
    const range = Math.max(halfW, halfH) + TERRAIN_MARGIN;
    const broken = state.broken;
    const key = `${state.biome},${bx},${by},${range},${state.clearX},${state.clearY},${broken.length},${broken[broken.length - 1]},${state.goneParts.size}`;
    if (key !== terrainKey) {
      terrainKey = key;
      const mx = (bx + 0.5) * TERRAIN_BLOCK;
      const my = (by + 0.5) * TERRAIN_BLOCK;
      shownObstacles = obstaclesNear(state, mx, my, range);
      shownPatches = snowPatchesNear(state.biome, mx, my, range);
      fillKinds(obstaclePool, bodies, shownObstacles, contextOfObstacle);
      shownObstacles.forEach((o, i) => {
        place(obstaclePool[i], o.x, o.y);
        obstaclePool[i].zIndex = o.y;
        obstaclePool[i].alpha = 1;
        // A lamp and a lit tree shine by themselves.
        obstaclePool[i].tint = o.kind === 'tall' ? 0xffffff : night.tint(o.x, o.y);
      });
      groupParts(partsNear(state, mx, my, range + PART_RISE_MAX));
    }
    const seen = standingParts.shown;
    for (let i = 0; i < seen.length; i++) {
      const part = seen[i];
      let behind = isBehindPart(part, p);
      for (let k = 0; !behind && k < state.enemies.length; k++) behind = isBehindPart(part, state.enemies[k]);
      standingParts.pool[i].alpha = behind ? PART_SEE_THROUGH_ALPHA : 1;
    }
    glowing.forEach(({ at, style, pair }, i) => {
      const context = pair[phaseOf(style)];
      if (glowPool[i].context !== context) glowPool[i].context = context;
      glowPool[i].alpha = standingParts.pool[at].alpha;
    });
    for (let i = 0; i < roofParts.shown.length; i++) {
      const roof = roofParts.shown[i];
      const under =
        Math.abs(p.x - roof.x) < roof.halfW && p.y > roof.y - roof.halfH - roof.rise && p.y < roof.y + roof.halfH;
      roofParts.pool[i].alpha = under ? ROOF_SEE_THROUGH_ALPHA : 1;
    }
    shownObstacles.forEach((o, i) => {
      const cover = coverOf(o);
      if (!cover) return;
      obstaclePool[i].alpha = isBehind(o, cover, state.player) || state.enemies.some((e) => isBehind(o, cover, e)) ? SEE_THROUGH_ALPHA : 1;
    });
  }

  /** Copies the parts of the lookup into their groups and draws one box for each. */
  function groupParts(list: Part[]): void {
    for (const g of partGroups) g.shown.length = 0;
    const used = [0, 0, 0];
    for (let i = 0; i < list.length; i++) {
      const src = list[i];
      // The roof over the pumps hangs over everything. The crown gate stands among the bodies:
      // it turns see-through like a building when somebody is in its passage or behind it.
      const at = src.kind === 'gasRoof' ? 2 : src.rise > 0 ? 1 : 0;
      const g = partGroups[at];
      const slot = (g.parts[used[at]] ??= { ...src });
      used[at]++;
      Object.assign(slot, src);
      // A part without a style must not keep the one of the part before it.
      slot.style = src.style;
      g.shown.push(slot);
    }
    for (const g of partGroups) {
      fillKinds(g.pool, g.parent, g.shown, contextOfPart);
      g.shown.forEach((part, i) => {
        place(g.pool[i], part.x, part.y);
        // What is lower on the screen is in front: the bodies are sorted by their y.
        g.pool[i].zIndex = part.y + part.halfH;
        g.pool[i].alpha = 1;
      });
    }
    glowing.length = 0;
    standingParts.shown.forEach((p, at) => {
      const pair = glowOf(p);
      if (pair) glowing.push({ at, style: p.style ?? 0, pair });
    });
    fillKinds(glowPool, glows, glowing, (g) => g.pair[phaseOf(g.style)]);
    glowing.forEach((g, i) => place(glowPool[i], standingParts.shown[g.at].x, standingParts.shown[g.at].y));
  }

  /** True when a body stands behind a building: inside the box that its rise covers above its base. */
  function isBehindPart(part: Part, b: { x: number; y: number; radius: number }): boolean {
    return (
      b.y < part.y + part.halfH &&
      b.y > part.y - part.halfH - part.rise - b.radius &&
      Math.abs(b.x - part.x) < part.halfW + b.radius
    );
  }

  /** True when a body stands behind a tall solid or a large boulder: inside the box of its drawing, above its base. */
  function isBehind(o: Obstacle, cover: { half: number; height: number }, b: { x: number; y: number; radius: number }): boolean {
    return b.y < o.y && b.y > o.y - cover.height - b.radius && Math.abs(b.x - o.x) < cover.half + b.radius;
  }

  /** A few bits of a broken obstacle that fly apart and fade for `PUFF_SECONDS`. */
  function drawPuffs(): void {
    puffList = puffList.filter((f) => state.time - f.at < (f.splash > 0 ? SPLASH_SECONDS : PUFF_SECONDS));
    const on = puffList.length > 0;
    if (!on && !puffsShown) return;
    puffsShown = on;
    puffs.clear();
    for (const f of puffList) {
      if (f.splash > 0) {
        drawSplash(f.x, f.y, Math.max(0, state.time - f.at) / SPLASH_SECONDS, f.splash === 1 ? 1 : 0.5);
        continue;
      }
      const t = Math.max(0, state.time - f.at) / PUFF_SECONDS;
      const d = 2 + 6 * t;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + 0.3;
        const x = Math.round(f.x + Math.cos(a) * d);
        const y = Math.round(f.y - 4 + Math.sin(a) * d * 0.7);
        if (k % 2 === 0) puffs.rect(x - 1, y - 1, 2, 2).fill({ color: COLORS.white, alpha: 1 - t });
        else puffs.rect(x, y, 1, 1).fill({ color: COLORS.outline, alpha: 0.8 * (1 - t) });
      }
    }
  }

  /** Drops of water that fly out from a hole in the ice and fade, `t` of the way through; `size` 1 for her, 0.5 for a snowman. */
  function drawSplash(fx: number, fy: number, t: number, size: number): void {
    const d = (3 + 12 * t) * size;
    const x0 = Math.round(fx);
    const y0 = Math.round(fy);
    puffs.ellipse(x0, y0, Math.max(1, Math.round(d)), Math.max(1, Math.round(d * 0.6))).stroke({
      width: 1,
      color: COLORS.white,
      alpha: 0.9 * (1 - t),
    });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      const x = Math.round(fx + Math.cos(a) * d * 1.2);
      // The drops rise and fall back as they fly out.
      const y = Math.round(fy + Math.sin(a) * d * 0.7 - 10 * size * t * (1 - t) * 4);
      if (k % 2 === 0) puffs.rect(x - 1, y - 1, 2, 2).fill({ color: COLORS.white, alpha: 1 - t });
      else puffs.rect(x, y, 1, 2).fill({ color: COLORS.dash, alpha: 1 - t });
    }
  }

  /** Puts the flash of a blast in the pool slot whose flash is oldest. */
  function addBlast(x: number, y: number, radius: number, at: number): void {
    let slot = blasts[0];
    for (const b of blasts) if (b.at < slot.at) slot = b;
    slot.x = x;
    slot.y = y;
    slot.radius = radius;
    slot.at = at;
  }

  /**
   * The wagons of the trams that drive, sorted with the bodies. Each is turned to the nearest
   * quarter, and its drawing leans by what is left, so its pixels stay whole along the rails. A wagon turns half see-through while she stands behind it.
   */
  function drawTrams(): void {
    const wagons = state.trams.flatMap((t) =>
      t.active
        ? t.wagons.map((wagon, i) => {
            const angle = Math.atan2(wagon.dy, wagon.dx);
            const quarter = Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
            const slopeStep = Math.round(Math.tan(angle - quarter) * WAGON_SLOPE_STEPS);
            const place = i === 0 ? 'first' : i === t.wagons.length - 1 ? 'last' : 'middle';
            return { wagon, quarter, context: wagonDrawing(place, slopeStep) };
          })
        : [],
    );
    fillKinds(tramPool, bodies, wagons, (w) => w.context);
    const p = state.player;
    for (let i = 0; i < wagons.length; i++) {
      const t = wagons[i].wagon;
      const g = tramPool[i];
      place(g, t.x, t.y);
      g.rotation = wagons[i].quarter;
      g.tint = night.tint(t.x, t.y);
      // Half the box round the turned wagon.
      const ex = (Math.abs(t.dx) * tuning.TRAM_LENGTH + Math.abs(t.dy) * tuning.TRAM_WIDTH) / 2;
      const ey = (Math.abs(t.dy) * tuning.TRAM_LENGTH + Math.abs(t.dx) * tuning.TRAM_WIDTH) / 2;
      g.zIndex = t.y + ey;
      const behind = p.y < t.y + ey && p.y > t.y - ey - 2 * p.radius && Math.abs(p.x - t.x) < ex + p.radius;
      g.alpha = behind ? PART_SEE_THROUGH_ALPHA : 1;
    }
  }

  /**
   * A scorch mark where each pump went off, a red light on each pump that was hit (it blinks
   * faster with each hit), and the flash of each blast: rings from white to orange that grow to
   * the radius and fade over `BLAST_SECONDS`.
   */
  function drawPumps(): void {
    const p = state.player;
    let gone = 0;
    let lit = false;
    for (const pump of state.pumps) {
      if (pump.gone) gone++;
      else if (pump.hits > 0) lit = true;
    }
    fillPool(scorchPool, scorches, contexts.scorch, gone);
    let k = 0;
    for (const pump of state.pumps) {
      if (pump.gone) place(scorchPool[k++], nearestCopy(pump.x, p.x), nearestCopy(pump.y, p.y));
    }
    for (const b of blasts) if (state.time - b.at < BLAST_SECONDS) lit = true;
    if (!lit && !flashesShown) return;
    flashesShown = lit;
    flashes.clear();
    if (!lit) return;
    for (const b of blasts) {
      const t = (state.time - b.at) / BLAST_SECONDS;
      if (t < 0 || t >= 1) continue;
      const grow = 1 - (1 - t) * (1 - t);
      const r = Math.max(2, Math.round(b.radius * (0.3 + 0.7 * grow)));
      const x = Math.round(b.x);
      const y = Math.round(b.y);
      const fade = 1 - t;
      flashes.circle(x, y, r).fill({ color: COLORS.blast, alpha: 0.35 * fade });
      flashes.circle(x, y, Math.round(r * 0.7)).fill({ color: COLORS.gold, alpha: 0.45 * fade });
      flashes.circle(x, y, Math.round(r * 0.4)).fill({ color: COLORS.white, alpha: 0.8 * fade });
      flashes.circle(x, y, r).stroke({ width: 3, color: COLORS.blast, alpha: fade });
      flashes.circle(x, y, Math.round(r * 0.7)).stroke({ width: 2, color: COLORS.white, alpha: fade });
    }
    // The light sits on top of the pump's front, on the copy of the part in view.
    const shown = standingParts.shown;
    for (const pump of state.pumps) {
      if (pump.gone || pump.hits <= 0) continue;
      if (Math.floor(state.time * 4 * pump.hits) % 2 !== 0) continue;
      for (let i = 0; i < shown.length; i++) {
        const part = shown[i];
        if (part.id !== pump.id) continue;
        const x = Math.round(part.x);
        const y = Math.round(part.y - part.halfH - part.rise + 2);
        flashes.rect(x - 2, y - 2, 4, 4).fill({ color: COLORS.warn, alpha: 0.35 });
        flashes.rect(x - 1, y - 1, 2, 2).fill(COLORS.warn);
      }
    }
  }

  /**
   * Dev only: the place for the staged scene of `biome`. The layout is fixed, so it searches
   * the tile for a place where a tall solid stands in view with room behind it, nothing crowds
   * her or what the scene puts around her (no water, no wall), and in the lake she stands on
   * ice beside a patch of snow. The best place also shows a low solid and two branches, one of
   * which the scene breaks; a level without that mix gives its first place with a tall solid, and
   * `branch` is null. Null when none is found.
   */
  function sceneSpot(biome: Biome): { x: number; y: number; tall: Obstacle; branch: Obstacle | null } | null {
    const inView = (o: Obstacle, x: number, y: number) => Math.abs(o.x - x) <= 70 && Math.abs(o.y - y) <= 60;
    const walled = (px: number, py: number) =>
      groundKindAt(state, px, py) === 'water' ||
      partsNear(state, px, py, 10).some(
        (q) => q.solid && Math.abs(q.x - px) < q.halfW + 9 && Math.abs(q.y - py) < q.halfH + 9,
      );
    let fallback: { x: number; y: number; tall: Obstacle; branch: null } | null = null;
    for (let ring = 0; ring <= SCENE_RINGS; ring++) {
      for (let gx = -ring; gx <= ring; gx++) {
        for (let gy = -ring; gy <= ring; gy++) {
          if (Math.max(Math.abs(gx), Math.abs(gy)) !== ring) continue;
          const x = gx * 20;
          const y = gy * 20;
          const near = obstaclesNear(state, x, y, 90);
          const crowds = near.some((o) =>
            SCENE_KEEP.some(([kx, ky]) => {
              const px = x + kx;
              const py = y + ky;
              if (Math.hypot(o.x - px, o.y - py) < o.radius + 9) return true;
              const cover = coverOf(o);
              return cover !== null && isBehind(o, cover, { x: px, y: py, radius: 8 });
            }),
          );
          if (crowds || SCENE_KEEP.some(([kx, ky]) => walled(x + kx, y + ky))) continue;
          // The tall solid whole on the screen, with room behind it for an enemy.
          const tall = near.find((o) => o.kind === 'tall' && inView(o, x, y) && o.y - y >= -10);
          if (!tall) continue;
          if (biome === 'lake') {
            const snow = snowPatchesNear(biome, x, y, 60);
            if (snow.length === 0 || snow.some((s) => Math.hypot(s.x - x, s.y - y) < s.radius)) continue;
          }
          const branches = near.filter((o) => o.kind === 'branch' && inView(o, x, y));
          if (branches.length >= 2 && near.some((o) => o.kind === 'low' && inView(o, x, y))) {
            return { x, y, tall, branch: branches[0] };
          }
          fallback ??= { x, y, tall, branch: null };
        }
      }
    }
    return fallback;
  }

  /**
   * Marks on the ground: the warning circle of each ticking clock, the line of each car that
   * warns, and the flash of a clock that burst.
   */
  function drawMarks(): void {
    clockFlashes = clockFlashes.filter((f) => state.time - f.at < CLOCK_FLASH);
    const ticking = state.zones.some((z) => z.kind === 'clock' && z.warn > 0);
    const on =
      ticking || clockFlashes.length > 0 || state.cars.some((c) => c.warn > 0) || state.enemies.some((e) => aimLine(e) > 0 || (e.hunt !== undefined && e.hunt.marks.length > 0));
    if (!on && !marksShown) return;
    marksShown = on;
    marks.clear();
    if (!on) return;
    for (const z of state.zones) {
      if (z.kind !== 'clock' || z.warn <= 0) continue;
      // The circle pulses with the ticks.
      const tick = Math.floor(z.warn * 4) % 2 === 0;
      const x = Math.round(z.x);
      const y = Math.round(z.y);
      const r = Math.round(z.radius);
      marks.circle(x, y, r).fill({ color: COLORS.warn, alpha: tick ? 0.22 : 0.12 });
      marks.circle(x, y, r).stroke({ width: 1, color: COLORS.warn, alpha: 0.9 });
    }
    // The view in world units, inset so the edge arrow shows whole.
    const inset = ARROW_INSET + CAR_ARROW;
    const left = -world.x + safe.left + inset;
    const top = -world.y + safe.top + inset;
    const right = -world.x + viewW - safe.right - inset;
    const bottom = -world.y + viewH - safe.bottom - inset;
    for (const c of state.cars) {
      if (c.warn <= 0) continue;
      // The line follows the road that the car will drive, through its bends.
      const path = c.path;
      if (path.length < 4) continue;
      marks.moveTo(Math.round(path[0]), Math.round(path[1]));
      for (let k = 2; k + 1 < path.length; k += 2) marks.lineTo(Math.round(path[k]), Math.round(path[k + 1]));
      marks.stroke({ width: CAR_WARN_WIDTH, color: COLORS.warn, alpha: 0.6, join: 'round', cap: 'round' });
      // An arrow where the car first comes onto the screen, pointing the way it drives there.
      let k = 0;
      let t: number | null = null;
      for (; k + 3 < path.length; k += 2) {
        t = enterAt(path[k], path[k + 1], path[k + 2], path[k + 3], left, top, right, bottom);
        if (t !== null) break;
      }
      if (t === null) continue;
      const x0 = path[k];
      const y0 = path[k + 1];
      const sx = path[k + 2] - x0;
      const sy = path[k + 3] - y0;
      const len = Math.hypot(sx, sy) || 1;
      const ux = sx / len;
      const uy = sy / len;
      const x = x0 + sx * t;
      const y = y0 + sy * t;
      const a = CAR_ARROW;
      const tip = [Math.round(x + ux * a), Math.round(y + uy * a)];
      const back1 = [Math.round(x - ux * a - uy * a), Math.round(y - uy * a + ux * a)];
      const back2 = [Math.round(x - ux * a + uy * a), Math.round(y - uy * a - ux * a)];
      marks.poly([...tip, ...back1, ...back2]).fill(COLORS.warn).stroke({ width: 1, color: COLORS.outline });
    }
    // The line of a leap, a pounce, or a chain, from the enemy for its whole length, until it starts.
    for (const e of state.enemies) {
      const length = aimLine(e);
      const w = e.wolf ?? e.hunt;
      if (length <= 0 || !w) continue;
      const x = Math.round(e.x);
      const y = Math.round(e.y);
      marks.moveTo(x, y);
      marks.lineTo(Math.round(e.x + w.dirX * length), Math.round(e.y + w.dirY * length));
      marks.stroke({ width: CAR_WARN_WIDTH, color: COLORS.warn, alpha: 0.6, join: 'round', cap: 'round' });
    }
    // The circles that a hunter is about to strike. The inside fills up until it does.
    for (const e of state.enemies) {
      for (const m of e.hunt?.marks ?? []) {
        const x = Math.round(m.x);
        const y = Math.round(m.y);
        marks.circle(x, y, Math.round(m.radius * (1 - m.time / m.full))).fill({ color: COLORS.warn, alpha: 0.3 });
        marks.circle(x, y, Math.round(m.radius)).fill({ color: COLORS.warn, alpha: 0.15 }).stroke({ width: 1, color: COLORS.warn, alpha: 0.9 });
      }
    }
    for (const f of clockFlashes) {
      const t = (state.time - f.at) / CLOCK_FLASH;
      const x = Math.round(f.x);
      const y = Math.round(f.y);
      const r = Math.round(f.radius);
      marks.circle(x, y, r).fill({ color: COLORS.white, alpha: 0.7 * (1 - t) });
      marks.circle(x, y, r).stroke({ width: 2, color: COLORS.warn, alpha: 1 - t });
    }
  }

  /** The length of the warning line of an enemy that has fixed its aim, or 0 for none. */
  function aimLine(e: GameState['enemies'][number]): number {
    if (e.wolf) return e.wolf.aimed && e.wolf.state === 'ready' ? tuning.WOLF_LEAP_DISTANCE : 0;
    if (e.hunt?.state !== 'ready') return 0;
    if (e.kind === 'krampus') return withHerSpeed(state, tuning.KRAMPUS_CHAIN_LENGTH);
    if (e.kind !== 'yuleCat') return aimLength(state, e);
    return e.hunt.aimed ? withHerSpeed(state, tuning.CAT_POUNCE_DISTANCE) : 0;
  }

  /** What a hunter of a map throws, over the bodies: rays, a wrench, cannon balls, a beam of light, or a spark. */
  function drawThrown(e: GameState['enemies'][number], h: HunterPhase): void {
    for (const b of h.bolts) {
      const x = Math.round(b.x);
      const y = Math.round(b.y);
      if (b.returns) {
        // The wrench spins: its handle, and a jaw at one end.
        const a = state.time * 22;
        const [ux, uy] = [Math.cos(a), Math.sin(a)];
        chain.moveTo(x - ux * 6, y - uy * 6).lineTo(x + ux * 6, y + uy * 6).stroke({ width: 4, color: COLORS.outline });
        chain.moveTo(x - ux * 5, y - uy * 5).lineTo(x + ux * 5, y + uy * 5).stroke({ width: 2, color: COLORS.metal });
        chain.circle(x + ux * 6, y + uy * 6, 3).fill(COLORS.metal).stroke({ width: 1, color: COLORS.outline });
      } else {
        chain.poly([x, y - 4, x + 3, y, x, y + 4, x - 3, y]).fill(COLORS.gold).stroke({ width: 1, color: COLORS.outline });
      }
    }
    if (e.kind === 'captainKidd') {
      for (const m of h.marks) {
        const y = Math.round(m.y - BALL_FALL * (m.time / m.full));
        chain.circle(Math.round(m.x), y, 4).fill(COLORS.hair).stroke({ width: 1, color: COLORS.outline });
        chain.rect(Math.round(m.x) - 2, y - 2, 1, 1).fill(COLORS.white);
      }
    }
    if (e.kind === 'lightKeeper' && h.reach > 0) {
      const x0 = e.x + (e.facingX < 0 ? -LANTERN.x : LANTERN.x);
      const y0 = e.y + LANTERN.y;
      const x1 = e.x + h.dirX * h.reach;
      const y1 = e.y + h.dirY * h.reach;
      const half = h.reach * tuning.KEEPER.spread + 2;
      // Faint while it warns.
      const alpha = h.state === 'act' ? 0.55 : 0.2;
      chain.poly([x0, y0, x1 - h.dirY * half, y1 + h.dirX * half, x1 + h.dirY * half, y1 - h.dirX * half]).fill({ color: COLORS.gold, alpha });
      chain.circle(x1, y1, half).fill({ color: COLORS.gold, alpha: alpha / 2 });
    }
    if (e.kind === 'jumperCables' && h.state === 'act') {
      // A spark that jumps between them, wider toward the shock.
      const p = state.player;
      const n = 7;
      const side = 2 + 4 * (h.time / tuning.CABLES.time);
      const flip = Math.floor(state.time * 16);
      chain.moveTo(e.x, e.y);
      for (let i = 1; i < n; i++) {
        const off = ((i + flip) % 2 === 0 ? 1 : -1) * side;
        chain.lineTo(e.x + ((p.x - e.x) * i) / n - e.facingY * off, e.y + ((p.y - e.y) * i) / n + e.facingX * off);
      }
      chain.lineTo(p.x, p.y).stroke({ width: 2, color: COLORS.gold });
    }
  }

  /** The chain of Krampus: links from his hand to the hook, which lies where the rule tests it. */
  function drawChain(): void {
    const thrown = state.enemies.filter((q) => q.hunt && (q.hunt.reach > 0 || q.hunt.bolts.length > 0 || q.hunt.marks.length > 0 || q.kind === 'jumperCables'));
    if (thrown.length === 0 && !chainShown) return;
    chainShown = thrown.length > 0;
    chain.clear();
    for (const q of thrown) if (q.hunt) drawThrown(q, q.hunt);
    const e = thrown.find((q) => q.kind === 'krampus');
    if (!e?.hunt || e.hunt.reach <= 0) return;
    const x0 = e.x + (e.facingX < 0 ? -CHAIN_HAND.x : CHAIN_HAND.x);
    const y0 = e.y + CHAIN_HAND.y;
    const x1 = e.x + e.hunt.dirX * e.hunt.reach;
    const y1 = e.y + e.hunt.dirY * e.hunt.reach;
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / CHAIN_LINK));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      const r = i === n ? 2 : 1;
      chain.rect(x - r, y - r, 2 * r + 1, 2 * r + 1).fill(COLORS.outline);
      if (i === n || i % 2 === 0) chain.rect(x - r + 1, y - r + 1, 2 * r - 1, 2 * r - 1).fill(COLORS.white);
    }
  }

  /** The push ring after a curl: it grows and fades over `CURL_BURST_DURATION`. A blast is bolder. */
  function drawBurst(): void {
    const p = state.player;
    const on = p.burstTimer > 0 && p.burstRadius > 0;
    if (!on) blastOn = false;
    if (!on && !burstShown) return;
    burstShown = on;
    burst.clear();
    if (!on) return;
    const t = 1 - p.burstTimer / tuning.CURL_BURST_DURATION;
    const r = Math.round(p.burstRadius * (0.4 + 0.6 * t));
    if (blastOn) {
      burst.circle(0, 0, r).fill({ color: COLORS.blast, alpha: 0.4 * (1 - t) });
      burst.circle(0, 0, r).stroke({ width: 3, color: COLORS.blast, alpha: 0.9 * (1 - t) });
      burst.circle(0, 0, Math.round(r * 0.6)).stroke({ width: 2, color: COLORS.gold, alpha: 0.9 * (1 - t) });
      return;
    }
    burst.circle(0, 0, r).fill({ color: COLORS.white, alpha: 0.25 * (1 - t) });
    burst.circle(0, 0, r).stroke({ width: 2, color: COLORS.outline, alpha: 0.6 * (1 - t) });
  }

  /** The ring round her while she is curled up: it fills in 24 steps with the charge. */
  function drawCharge(): void {
    const p = state.player;
    const steps = p.curled ? Math.max(1, Math.round(p.curlCharge * 24)) : 0;
    if (steps === shownCharge) return;
    shownCharge = steps;
    charge.clear();
    if (steps === 0) return;
    charge.circle(0, 0, CHARGE_RADIUS).stroke({ width: 4, color: COLORS.outline, alpha: 0.5 });
    const from = -Math.PI / 2;
    const to = from + (Math.PI * 2 * steps) / 24;
    // An arc joins the end of the path before it, so its own start is set first.
    charge.moveTo(CHARGE_RADIUS * Math.cos(from), CHARGE_RADIUS * Math.sin(from));
    charge.arc(0, 0, CHARGE_RADIUS, from, to).stroke({ width: 2, color: COLORS.red });
  }

  let thawShown = '';

  /** A frozen present shows less ice as it thaws. */
  function chestDrawing(c: Chest): GraphicsContext {
    if (c.locked) return lockedContext;
    return c.ice === undefined ? contexts.chest : c.ice > 2 / 3 ? frozenContexts.whole : c.ice > 1 / 3 ? frozenContexts.cracked : frozenContexts.low;
  }

  /**
   * The ring round each frozen present: a string of Christmas lights on the ground. The bulbs come
   * on one after another as it thaws, and twinkle. The ground inside is warm while she thaws it.
   */
  function drawThaw(): void {
    const blink = calm ? 0 : Math.floor(state.time / THAW_TWINKLE) % 2;
    const rings = state.chests.flatMap((c) =>
      c.ice === undefined ? [] : [{ x: Math.round(c.x), y: Math.round(c.y), lit: Math.floor((1 - c.ice) * THAW_BULBS), on: isThawing(state, c) }],
    );
    const key = rings.map((r) => `${r.x},${r.y},${r.lit},${r.on},${r.lit > 0 ? blink : 0}`).join(';');
    if (key === thawShown) return;
    thawShown = key;
    thaw.clear();
    for (const { x, y, lit, on } of rings) drawLightRing(thaw, x, y, tuning.THAW_RADIUS, THAW_BULBS, lit, on, blink);
  }

  /** The flash ring of a revive, then a ring round her for as long as it protects her. */
  function drawShield(): void {
    const since = state.time - revivedAt;
    const flash = since >= 0 && since < REVIVE_FLASH ? since / REVIVE_FLASH : -1;
    const guarded = state.protectionTimer > 0;
    const key = `${flash >= 0 ? Math.round(flash * 12) : -1},${guarded}`;
    place(shield, state.player.x, state.player.y);
    if (key === shownShield) return;
    shownShield = key;
    shield.clear();
    if (guarded) shield.circle(0, 0, 9).stroke({ width: 1, color: COLORS.shield, alpha: 0.9 });
    if (flash >= 0) {
      const r = Math.round(8 + (tuning.REVIVE_RADIUS - 8) * flash);
      shield.circle(0, 0, r).fill({ color: COLORS.white, alpha: 0.5 * (1 - flash) });
      shield.circle(0, 0, r).stroke({ width: 2, color: COLORS.shield, alpha: 1 - flash });
    }
  }

  /** Shows or hides the sprite of the banner and its letters, which are on a canvas of their own. */
  function showBanner(visible: boolean): void {
    banner.visible = visible;
    bannerLines.show(visible);
  }

  /**
   * The banner, for the seconds of its entry. It has no background. It hangs under the
   * countdown, always in the middle of the view. An item shows its sprite, with the name and the tag of
   * its effect centred under it. In landscape there is no room for that above her, so the banner of an item
   * covers her while it shows. The open portal has the largest title, which pulses with the glow.
   */
  function drawBanner(): void {
    const waits = bannerItem !== undefined && bannerQueue.length > 0;
    if (bannerText !== '' && state.time >= (waits ? Math.min(bannerUntil, bannerSince + BANNER_SHORT) : bannerUntil)) bannerText = '';
    let fresh = false;
    if (bannerText === '' && bannerQueue.length > 0) {
      const next = bannerQueue.shift()!;
      bannerText = next.title;
      bannerTag = next.tag;
      bannerItem = next.item;
      bannerPortal = next.portal === true;
      bannerSince = state.time;
      bannerUntil = state.time + next.seconds;
      fresh = true;
    }
    // In portrait the bar of a boss hangs under the countdown.
    const top = safe.top + STAGE_Y + STAGE_H + BANNER_GAP + (bossView.barOn() && viewH > viewW ? BOSS_BAR_ROOM : 0);
    const room = viewW - 2;
    // In portrait the sprite is half as large where it would cover her.
    const spriteScale = viewH > viewW && top + BANNER_ITEM_H > Math.floor(viewH / 2) - herTop ? 1 : BANNER_SPRITE_SCALE;
    const bright = !bannerPortal || portalPulse(state.time - bannerSince, calm) >= 0.5;
    const sizes = `${spriteScale},${room},${bright}`;
    if (bannerText !== '' && (fresh || sizes !== bannerSizes)) {
      bannerSizes = sizes;
      const pad = BANNER_OUTLINE;
      const title = bannerText.toUpperCase();
      // In landscape a banner without an item hangs close above her, so its letters are small.
      let scale = bannerItem === undefined && !bannerPortal && viewW > viewH ? 1 : FONT_SCALE;
      const side = bannerItem ? ITEM_SIDE * spriteScale : 0;
      const fits = (line: { width: number }) => line.width * scale + 2 * pad <= room;
      let names = [textPixels(title)];
      // A name that is too wide goes on two lines, and one that is still too wide gets small letters.
      const space = title.lastIndexOf(' ');
      if (space > 0 && !fits(names[0])) names = [textPixels(title.slice(0, space)), textPixels(title.slice(space + 1))];
      const tag = textPixels(bannerTag);
      if (![...names, tag].every(fits)) scale = 1;
      const titleScale = bannerPortal && names.every((n) => n.width * PORTAL_SCALE + 2 * pad <= room) ? PORTAL_SCALE : scale;
      const lineH = GLYPH_HEIGHT * titleScale + 2;
      bannerWidth = 2 * pad + Math.max(side, tag.width * scale, ...names.map((n) => n.width * titleScale));
      // The width is odd or even as the sprite is, so that the middle of both is the same.
      if (bannerItem && (bannerWidth - side) % 2 !== 0) bannerWidth++;
      const textY = pad + (bannerItem ? side + BANNER_GAP : 0);
      bannerHeight = textY + lineH * names.length + GLYPH_HEIGHT * scale + pad;
      // The field shows through, so a dark outline keeps the letters clear on snow and on ice.
      const line = (text: TextPixels, y: number, color: number, scale: number): TextLine => ({
        text,
        x: Math.floor((bannerWidth - text.width * scale) / 2),
        y,
        scale,
        color,
        outline: COLORS.bannerDark,
      });
      bannerLines.draw(bannerWidth, bannerHeight, [
        ...names.map((n, i) => line(n, textY + i * lineH, bright ? COLORS.white : COLORS.portalGlow, titleScale)),
        line(tag, textY + names.length * lineH, COLORS.gold, scale),
      ]);
      bannerIcon.visible = bannerItem !== undefined;
      if (bannerItem) {
        bannerIcon.context = itemContexts[bannerItem];
        bannerIcon.scale.x = bannerIcon.scale.y = spriteScale;
        // The anchor of an item is its middle.
        bannerIcon.position.set(bannerWidth / 2, pad + side / 2);
      }
    }
    // The pause menu lies over the field, and a banner would show through its text.
    showBanner(bannerText !== '' && !paused);
    banner.position.set(Math.round(viewW / 2 - bannerWidth / 2), top);
    bannerLines.place(banner.x, top, screenFit);
    sparkle.visible = banner.visible && (bannerItem !== undefined || bannerPortal);
    if (sparkle.visible) {
      const box = { x: banner.x, y: top, width: bannerWidth, height: bannerHeight };
      const t = state.time - bannerSince;
      drawSparkle(sparkle, box, t, bannerItem ? TIER_COLORS[ITEMS[bannerItem].tier] : PORTAL_COLORS, calm);
      if (bannerPortal) drawPortalCall(sparkle, { width: viewW, height: viewH }, t, PORTAL_SECONDS, calm);
    }
  }

  /**
   * Dev only: stages one picture of `biome` for a screenshot in either orientation: every
   * drawing of M2, one of each enemy kind of the biome, two shots in flight, the portal off
   * the screen, and the attacks of the biome. It builds from a clean field each time, and the
   * game holds still for `SCENE_SECONDS`.
   */
  function scene(biome: Biome = 'forest'): void {
    const p = state.player;
    state.biome = biome;
    state.boss = null;
    for (const list of [state.enemies, state.snowballs, state.shots, state.zones, state.cars, state.shrines, state.bullets, state.hazards]) list.length = 0;
    // The whole layout, far from the clear start, at a place that shows the three kinds.
    state.broken = [];
    state.wear = {};
    state.clearX = 1e6;
    state.clearY = 1e6;
    puffList = [];
    effects.clear();
    const spot = sceneSpot(biome);
    if (spot) {
      p.x = spot.x;
      p.y = spot.y;
      // One branch broken away, its puff caught half way.
      if (spot.branch) {
        state.broken.push(spot.branch.id);
        puffList.push({ x: spot.branch.x, y: spot.branch.y, at: state.time - PUFF_SECONDS / 3, splash: 0 });
      }
    }
    state.spawnBudget = -Infinity;
    state.chestTimer = Infinity;
    const at = (dx: number, dy: number) => ({ id: state.nextId++, x: p.x + dx, y: p.y + dy });
    // One chest on the screen and one far off it, so an arrow shows.
    state.chests = [
      { ...at(30, -40), radius: tuning.CHEST_RADIUS, ice: 0.6 },
      { ...at(300, -300), radius: tuning.CHEST_RADIUS },
    ];
    state.treats = [
      { ...at(-30, 25), radius: tuning.TREAT_RADIUS, heal: tuning.TREAT_HEAL, life: tuning.TREAT_LIFE },
    ];
    // The portal off the screen the other way, so its own arrow shows.
    state.portal = { ...at(-300, 300), radius: tuning.PORTAL_RADIUS };
    const enemy = (kind: EnemyKind, dx: number, dy: number, radius: number) =>
      state.enemies.push({
        ...at(dx, dy),
        kind,
        radius,
        health: 1e6,
        maxHealth: 1e6,
        facingX: dx > 0 ? -1 : 1,
        facingY: 0,
        hitTimer: 0,
        throwTimer: tuning.ELF_THROW_INTERVAL,
      });
    // The snowman stands behind the tall solid, which turns half see-through.
    if (spot) enemy('snowman', spot.tall.x - p.x, spot.tall.y - 14 - p.y, tuning.SNOWMAN_RADIUS);
    else enemy('snowman', -60, -30, tuning.SNOWMAN_RADIUS);
    // The gingerbread burns, and the elf bleeds, with the trail of its way behind it.
    enemy('gingerbread', 55, 35, tuning.SNOWMAN_RADIUS);
    state.enemies[state.enemies.length - 1]!.burn = { time: tuning.BURN_TIME, dps: 0 };
    enemy('elf', -20, 60, tuning.SNOWMAN_RADIUS);
    state.enemies[state.enemies.length - 1]!.bleed = { time: tuning.BLEED_TIME, dps: 0 };
    for (let k = 1; k <= 6; k++) effects.addSpot(p.x - 20 - k * 7, p.y + 66 + (k % 3) * 2);
    // One wolf in the last 0.3 seconds of getting ready, with the line of its leap through her.
    enemy('wolf', 40, 0, tuning.SNOWMAN_RADIUS);
    const wolf = state.enemies[state.enemies.length - 1]!;
    wolf.wolf = { ...newWolf(), state: 'ready', time: tuning.WOLF_READY_TIME - tuning.WOLF_AIM_LEAD / 2, dirX: -1, dirY: 0, aimed: true };
    // Two shots of the biome's kind, flying from the elf at her.
    for (const share of [0.7, 0.4]) {
      const d = Math.hypot(20, 60);
      state.shots.push({
        ...at(-20 * share, 60 * share),
        radius: tuning.SHOT_RADIUS,
        kind: SHOT_KINDS[biome],
        vx: (20 / d) * tuning.SHOT_SPEED,
        vy: (-60 / d) * tuning.SHOT_SPEED,
        damage: tuning.SHOT_DAMAGE,
        life: tuning.SHOT_LIFETIME,
      });
    }
    const zone = (kind: Zone['kind'], dx: number, dy: number, radius: number, warn: number, life: number) =>
      state.zones.push({ ...at(dx, dy), kind, radius, warn, life });
    if (biome === 'lake') zone('clock', 40, -5, tuning.CLOCK_RADIUS, tuning.CLOCK_WARN / 2, 0);
    if (biome === 'forest' || biome === 'lake') {
      // One cloud of hail that warns, and one gust that falls.
      zone('hail', -50, 45, tuning.HAIL_RADIUS_MIN, tuning.HAIL_WARN / 2, 6);
      zone('hail', -35, -75, 50, 0, 6);
    }
    if (biome === 'dresden') {
      // A swarm of forms on her right, in an arc.
      for (let i = 0; i < tuning.FORM_COUNT; i++) {
        const angle = (i / (tuning.FORM_COUNT - 1) - 0.5) * tuning.FORM_ARC;
        enemy('form', Math.round(70 * Math.cos(angle)), Math.round(70 * Math.sin(angle)), tuning.FORM_RADIUS);
      }
    }
    // The deer stand on their spots, and in Sandy Hook one runs past her.
    startDeer(state);
    if (biome === 'sandyHook') {
      // A dagger elf that runs, one with its daggers up, and one that stabs.
      for (const [dx, dy, pose] of [[-62, 5, 'run'], [22, 28, 'ready'], [-20, -6, 'stab']] as const) {
        enemy('daggerElf', dx, dy, tuning.SNOWMAN_RADIUS);
        state.enemies[state.enemies.length - 1]!.stab = { ...newStab(), state: pose, dirX: 1 };
      }
      const [near, runs] = state.deer;
      if (near) Object.assign(near, { x: p.x + 55, y: p.y - 62 });
      if (runs) Object.assign(runs, { x: p.x - 48, y: p.y - 70, runTimer: 1, dirX: -1 });
    }
    if (biome === 'suburb') {
      const nails = [
        [9, -17],
        [-9, -11],
        [20, -4],
        [1, 0],
        [-12, 9],
        [13, 13],
      ];
      for (const [dx, dy] of nails.slice(0, tuning.NAIL_COUNT)) {
        zone('nail', 35 + dx, -10 + dy, tuning.NAIL_RADIUS, 0, tuning.NAIL_LIFE);
      }
      zone('puddle', -45, -55, tuning.PUDDLE_RADIUS, 0, tuning.PUDDLE_LIFE);
      zone('cloud', 45, 65, tuning.CLOUD_RADIUS, 0, tuning.CLOUD_LIFE);
      const car = (dx: number, dy: number, ux: number, uy: number, warn: number) => {
        const c = at(dx, dy);
        state.cars.push({
          ...c,
          radius: tuning.CAR_RADIUS,
          warn,
          fromX: c.x - ux * tuning.CAR_HALF_LENGTH,
          fromY: c.y - uy * tuning.CAR_HALF_LENGTH,
          toX: c.x + ux * tuning.CAR_HALF_LENGTH,
          toY: c.y + uy * tuning.CAR_HALF_LENGTH,
          vx: ux * tuning.CAR_SPEED,
          vy: uy * tuning.CAR_SPEED,
          path: [c.x - ux * tuning.CAR_HALF_LENGTH, c.y - uy * tuning.CAR_HALF_LENGTH, c.x + ux * tuning.CAR_HALF_LENGTH, c.y + uy * tuning.CAR_HALF_LENGTH],
          along: 0,
          hitIds: [],
        });
      };
      // One car in its warning, its line across the screen, and one driving down.
      car(0, 45, 1, 0, tuning.CAR_WARN);
      car(-65, 10, 0, 1, 0);
    }
    // Seven kinds of items, two copies of the mocha. Matcha gives the second dash pip, and
    // sprouts widen the health bar. The items and the stats start clean, so every call matches.
    const clean = createGame(0);
    state.items = clean.items;
    state.stats = clean.stats;
    p.maxHealth = clean.player.maxHealth;
    p.dashCharges = clean.player.dashCharges;
    p.maxDashCharges = clean.player.maxDashCharges;
    p.dashRecharge = 0;
    const items: ItemId[] = ['mocha', 'mocha', 'sprouts', 'merci', 'matcha', 'tostones', 'necklace', 'rickyBlue'];
    for (const id of items) giveItem(state, id);
    state.events.length = 0;
    p.health = p.maxHealth * 0.6;
    state.protectionTimer = SCENE_SECONDS;
    bannerQueue.length = 0;
    bannerText = '';
    surge.clear();
    bannerQueue.push(itemBanner('rickyBlue', SCENE_SECONDS));
    heldUntil = performance.now() + SCENE_SECONDS * 1000;
    snapshot();
    dirty = true;
  }

  /**
   * Dev only: puts her at (x, y) of `biome` on a clean field, whole and protected, and holds the
   * run still for `SCENE_SECONDS`, for a screenshot of a place.
   */
  function visit(biome: Biome, x: number, y: number): void {
    state.biome = biome;
    state.boss = null;
    for (const list of [state.enemies, state.snowballs, state.shots, state.zones, state.cars, state.shrines, state.bullets, state.hazards, state.treats]) list.length = 0;
    state.chests = [];
    state.portal = null;
    state.broken = [];
    state.wear = {};
    state.clearX = 1e6;
    state.clearY = 1e6;
    state.spawnBudget = -Infinity;
    state.chestTimer = Infinity;
    state.player.x = x;
    state.player.y = y;
    startDeer(state);
    state.player.health = state.player.maxHealth;
    state.protectionTimer = SCENE_SECONDS;
    puffList = [];
    surge.clear();
    effects.clear();
    heldUntil = performance.now() + SCENE_SECONDS * 1000;
    snapshot();
    dirty = true;
  }

  /**
   * Dev only: after `visit`, stages one drawing near her for a screenshot. `ice`: three discs of damage
   * from a third to nearly all, a disc that counts down, and a round hole, near her. `tram`: a tram on the nearest
   * rails, with her just behind it. `blast`: the nearest pump gone in mid-flash, the next with two
   * hits, and a car that warns along the stretch of road nearest her.
   */
  function showcase(kind: XmasGameShowcase): void {
    const p = state.player;
    // The staged ones are no first meeting, so no card covers the scene.
    for (const hunter of ALL_HUNTERS) met.add(hunter);
    if (kind === 'hunters') {
      // The three hunters that come everywhere in the pose that warns, and the chain of a second Krampus on her.
      const add = (hunter: HunterKind, dx: number, dy: number, phase: Partial<HunterPhase>) =>
        state.enemies.push({
          id: state.nextId++, kind: hunter, x: p.x + dx, y: p.y + dy, radius: tuning.HUNTER_RADIUS[hunter],
          health: 1e6, maxHealth: 1e6, facingX: dx > 0 ? -1 : 1, facingY: 0, hitTimer: 0, throwTimer: 0,
          hunt: { ...newHunt(hunter), dirX: dx > 0 ? -1 : 1, ...phase },
        });
      add('tinselSnake', -55, -50, {});
      add('tinselSnake', 0, 2, { state: 'wrap' });
      add('yuleCat', -60, 45, { state: 'ready' });
      add('yuleCat', 45, 55, { state: 'stalk' });
      add('yuleCat', 20, -75, { state: 'pounce', lift: 1 });
      add('krampus', -65, 0, { state: 'stalk' });
      add('krampus', 65, 0, { state: 'pull', reach: 60 });
    } else if (kind === 'mapHunters') {
      // The three hunters of this map, each in the four things that it does, and what they throw.
      MAP_HUNTERS[state.biome].forEach((hunter, row) => {
        (['stalk', 'ready', 'act', 'rest'] as const).forEach((phase, column) => {
          const dx = [-75, -30, 30, 75][column];
          const dy = (row - 1) * 48 + (row === 1 ? 6 : 0);
          const dirX = dx > 0 ? -1 : 1;
          const hunt = { ...newHunt(hunter), state: phase, dirX, aimed: phase === 'ready' };
          if (phase === 'act') {
            const at = { x: p.x + dx, y: p.y + dy };
            if (hunter === 'lightKeeper') hunt.reach = 90;
            if (hunter === 'moravianStar' || hunter === 'mechanic') {
              hunt.bolts = [{ ...at, x: at.x - 22, vx: 0, vy: 0, life: 9, damage: 0, returns: hunter === 'mechanic', back: false, hit: false }];
            }
            if (['icePike', 'rubberStamp', 'captainKidd'].includes(hunter)) {
              hunt.marks = [{ x: at.x - 20, y: at.y + 8, radius: 16, time: 0.4, full: 1 }];
            }
          }
          state.enemies.push({
            id: state.nextId++, kind: hunter, x: p.x + dx, y: p.y + dy, radius: tuning.HUNTER_RADIUS[hunter],
            health: 1e6, maxHealth: 1e6, facingX: dirX, facingY: 0, hitTimer: 0, throwTimer: 0, hunt,
          });
        });
      });
    } else if (kind === 'ice' && state.biome === 'lake') {
      if (state.ice === null) updateIce(state, 0);
      const ice = state.ice;
      if (ice === null) return;
      const codes = ice.codes;
      const range = ICE_THIN_MAX - ICE_THIN_MIN;
      // Discs of damage with a soft edge: the damage is the peak times one minus the square of the
      // way out from the centre, so that most of a disc shows the stage of its peak.
      const disc = (cx: number, cy: number, r: number, set: (index: number, f: number) => void): void => {
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
          for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
            if (d >= r) continue;
            // As in play: only thin ice cracks and breaks.
            if (groundKindAt(state, x + 0.5, y + 0.5) !== 'thinIce') continue;
            const wx = mod(x, ICE_SIDE);
            const wy = mod(y, ICE_SIDE);
            set(wy * ICE_SIDE + wx, 1 - (d / r) ** 2);
            markIce(ice, wx, wy);
          }
        }
      };
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      const peaks = [0.33, 0.66, 0.95];
      peaks.forEach((peak, k) => {
        disc(px - 70 + k * 70, py + 55, 42, (index, f) => {
          const damage = peak * range * f;
          if (damage > ice.damage[index]!) ice.damage[index] = damage;
          codes[index] = Math.max(codes[index]!, ICE_THIN_MIN + Math.floor(ice.damage[index]!));
        });
      });
      disc(px - 45, py - 45, 16, (index) => {
        // The pixels join the list that counts down, so that they stop blinking when they break.
        if (codes[index]! < ICE_FALLING_MIN || codes[index]! > ICE_FALLING_MAX) startBreak(ice, index);
        codes[index] = ICE_FALLING_MIN + ((index * 7) % (ICE_FALLING_MAX - ICE_FALLING_MIN));
      });
      disc(px + 45, py - 45, 13, (index) => {
        codes[index] = ICE_BROKEN;
      });
      syncIce();
    } else if (kind === 'tram' && state.biome === 'dresden') {
      if (state.trams.length === 0) startTrams(state);
      let best = Infinity;
      for (const t of state.trams) {
        const { pts, cum } = t.route;
        for (let k = 0; k + 3 < pts.length; k += 2) {
          const ox = nearestCopy(pts[k], p.x) - pts[k];
          const oy = nearestCopy(pts[k + 1], p.y) - pts[k + 1];
          const ax = pts[k] + ox;
          const ay = pts[k + 1] + oy;
          const sx = pts[k + 2] - pts[k];
          const sy = pts[k + 3] - pts[k + 1];
          const len = Math.hypot(sx, sy) || 1;
          const u = Math.max(0, Math.min(len, ((p.x - ax) * sx + (p.y - ay) * sy) / len));
          const x = ax + (sx / len) * u;
          const y = ay + (sy / len) * u;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d >= best) continue;
          best = d;
          for (const other of state.trams) other.active = false;
          stageTram(state, t, cum[k / 2] + u, ox, oy);
        }
      }
      // She stands just in front of it, on the side down the screen.
      const t = state.trams.find((q) => q.active)?.wagons[1];
      if (t) {
        const side = t.dx >= 0 ? 1 : -1;
        p.x = t.x - t.dy * side * (tuning.TRAM_WIDTH / 2 + p.radius + 2);
        p.y = t.y + t.dx * side * (tuning.TRAM_WIDTH / 2 + p.radius + 2);
      }
    } else if (kind === 'blast' && state.biome === 'suburb') {
      if (state.pumps.length === 0) startPumps(state);
      const byDistance = [...state.pumps].sort(
        (a, b) =>
          Math.hypot(nearestCopy(a.x, p.x) - p.x, nearestCopy(a.y, p.y) - p.y) -
          Math.hypot(nearestCopy(b.x, p.x) - p.x, nearestCopy(b.y, p.y) - p.y),
      );
      const [first, second] = byDistance;
      if (first) {
        first.gone = true;
        state.goneParts.add(first.id);
        addBlast(nearestCopy(first.x, p.x), nearestCopy(first.y, p.y), tuning.PUMP_BLAST_RADIUS, state.time - BLAST_SECONDS * 0.35);
      }
      if (second) second.hits = 2;
      // The stretch of road nearest a point above her, 6 points each way, at the copy nearest her.
      const qy = p.y - 110;
      let best = Infinity;
      let road: [number, number][] = [];
      let at = 0;
      for (const r of levelOf(state).roads) {
        r.points.forEach(([x, y], k) => {
          const d = Math.hypot(nearestCopy(x, p.x) - p.x, nearestCopy(y, qy) - qy);
          if (d < best) {
            best = d;
            road = r.points;
            at = k;
          }
        });
      }
      const stretch = road.slice(Math.max(0, at - 6), at + 7);
      if (stretch.length >= 2) {
        const ox = nearestCopy(road[at][0], p.x) - road[at][0];
        const oy = nearestCopy(road[at][1], qy) - road[at][1];
        const path = stretch.flatMap(([x, y]) => [x + ox, y + oy]);
        const n = path.length;
        state.cars.push({
          id: state.nextId++,
          x: path[0],
          y: path[1],
          radius: tuning.CAR_RADIUS,
          warn: tuning.CAR_WARN,
          fromX: path[0],
          fromY: path[1],
          toX: path[n - 2],
          toY: path[n - 1],
          vx: 0,
          vy: 0,
          path,
          along: 0,
          hitIds: [],
        });
      }
    }
    snapshot();
    dirty = true;
  }

  /**
   * An arrow at the safe edge for each chest off the screen, and one in another color for the
   * portal, on the line from her to it. Red ones show where the hunters are or come from. Returns whether
   * an arrow changed.
   */
  function drawArrows(cx: number, cy: number, halfW: number, halfH: number): boolean {
    const offScreen = (b: { x: number; y: number; radius: number }) => {
      const sx = halfW + b.x - cx;
      const sy = halfH + b.y - cy;
      const r = b.radius;
      return sx + r < 0 || sx - r > viewW || sy + r < 0 || sy - r > viewH;
    };
    /** Points `g` from the edge at `b`. Returns whether it moved or turned. */
    const aim = (g: Graphics, b: { x: number; y: number }): boolean => {
      const dx = b.x - cx;
      const dy = b.y - cy;
      const left = safe.left + ARROW_INSET - halfW;
      const right = viewW - safe.right - ARROW_INSET - halfW;
      const top = safe.top + ARROW_INSET - halfH;
      const bottom = viewH - safe.bottom - ARROW_INSET - halfH;
      // The share of the way to the target at which the line leaves the safe area.
      const t = Math.min(
        dx > 0 ? right / dx : dx < 0 ? left / dx : Infinity,
        dy > 0 ? bottom / dy : dy < 0 ? top / dy : Infinity,
      );
      const angle = Math.atan2(dy, dx);
      let moved = place(g, halfW + dx * t, halfH + dy * t);
      if (g.rotation !== angle) {
        g.rotation = angle;
        moved = true;
      }
      return moved;
    };
    const off = state.chests.filter(offScreen);
    fillPool(arrowPool, arrows, contexts.arrow, off.length);
    let changed = off.length !== shownArrows.length;
    shownArrows.length = off.length;
    off.forEach((c, i) => {
      const g = arrowPool[i];
      changed = aim(g, c) || changed;
      shownArrows[i] = { x: g.x, y: g.y, angle: g.rotation, chest: c.id };
    });
    const portal = state.portal && offScreen(state.portal) ? state.portal : null;
    if (portalArrow.visible !== (portal !== null)) {
      portalArrow.visible = portal !== null;
      changed = true;
    }
    if (portal) {
      changed = aim(portalArrow, portal) || changed;
      // The plate of the countdown would hide the arrow of a portal straight up, so it goes beside the plate.
      const middle = stageX + stageW / 2;
      const clear = stageW / 2 + PORTAL_ARROW_GAP;
      if (portalArrow.y < safe.top + STAGE_Y + STAGE_H && Math.abs(portalArrow.x - middle) < clear) {
        place(portalArrow, middle + (portalArrow.x < middle ? -clear : clear), portalArrow.y);
        changed = true;
      }
    }
    // The arrow is large while the portal calls her.
    const calls = bannerPortal && bannerText !== '';
    const size = calls ? 1 + (PORTAL_ARROW_SCALE - 1) * portalPulse(state.time - bannerSince, calm) : 1;
    if (portalArrow.scale.x !== size) {
      portalArrow.scale.x = portalArrow.scale.y = size;
      changed = true;
    }
    const hunters: { x: number; y: number }[] = state.enemies.filter((e) => e.hunt !== undefined && offScreen(e));
    const coming = hunterSpot(state);
    if (coming) hunters.push(coming);
    fillPool(hunterArrowPool, hunterArrows, contexts.hunterArrow, hunters.length);
    changed = hunters.length !== hunterArrowsShown || changed;
    hunterArrowsShown = hunters.length;
    hunters.forEach((b, i) => {
      changed = aim(hunterArrowPool[i], b) || changed;
    });
    for (const kind of ['survival', 'battle'] as const) {
      const g = shrineArrows[kind];
      const s = state.boss || state.portal ? undefined : state.shrines.find((q) => q.kind === kind && q.state === 'idle');
      const shows = s !== undefined && offScreen(s) && Math.hypot(s.x - cx, s.y - cy) < SHRINE_ARROW_REACH;
      if (g.visible !== shows) {
        g.visible = shows;
        changed = true;
      }
      if (s && shows) changed = aim(g, s) || changed;
    }
    portalArrowShown = portal ? { x: portalArrow.x, y: portalArrow.y, angle: portalArrow.rotation } : null;
    return changed;
  }

  /** The left edge of the time on its plate, base pixels. */
  let clockX = 0;
  /**
   * The countdown: one dark plate with the time left, and the bar of the stage right under it. The
   * bar fills up to the portal, in the color of the portal. Each mark is a new enemy power, and a
   * reached one is gold.
   */
  function drawStage(): void {
    const time = formatTime(state.portal ? 0 : Math.max(0, Math.ceil(tuning.STAGE_DURATION - state.stageTime)));
    const w = stageW - 2 * STAGE_PAD - 2;
    // The portal is open at the end of the time, so the bar is full with it.
    const filled = Math.floor(w * (state.portal ? 1 : Math.min(1, state.stageTime / tuning.STAGE_DURATION)));
    const reached = tuning.ENEMY_POWER_TIMES.filter((t) => state.stageTime >= t).length;
    stage.position.set(stageX, safe.top + STAGE_Y);
    const placeClock = () => clockText.place(stageX + clockX, safe.top + STAGE_Y + STAGE_PAD, screenFit);
    const key = `${time},${w},${filled},${reached}`;
    if (key === shownStage) return placeClock();
    shownStage = key;
    shownTime = time;
    stage.clear();
    stage.rect(0, 0, stageW, STAGE_H).fill({ color: COLORS.bannerDark, alpha: 0.85 });
    const clock = textPixels(time);
    // While the clock runs at another speed, a red tag such as X2 sits left of the time.
    const tag = textPixels(speedTag);
    const tagW = speedTag === '' ? 0 : tag.width + 3;
    const textW = (tagW + clock.width) * FONT_SCALE;
    clockX = Math.round((stageW - textW) / 2);
    clockText.draw(textW, GLYPH_HEIGHT * FONT_SCALE, [
      { text: tag, x: 0, y: 0, scale: FONT_SCALE, color: COLORS.red },
      { text: clock, x: tagW * FONT_SCALE, y: 0, scale: FONT_SCALE, color: COLORS.white },
    ]);
    placeClock();
    const y = STAGE_H - STAGE_PAD - PROGRESS_H;
    stage.rect(STAGE_PAD, y, w + 2, PROGRESS_H).fill(COLORS.outline);
    stage.rect(STAGE_PAD + 1, y + 1, w, PROGRESS_H - 2).fill(COLORS.healthEmpty);
    if (filled > 0) stage.rect(STAGE_PAD + 1, y + 1, filled, PROGRESS_H - 2).fill(COLORS.portalGlow);
    tuning.ENEMY_POWER_TIMES.forEach((t, i) => {
      const x = STAGE_PAD + 1 + Math.floor((w * t) / tuning.STAGE_DURATION);
      stage.rect(x, y - 1, 1, PROGRESS_H + 2).fill(i < reached ? COLORS.gold : COLORS.white);
    });
  }

  function drawHud(): void {
    const p = state.player;
    const hp = Math.max(0, Math.ceil(p.health));
    // The bar grows with her maximum health, up to `BAR_MAX_W`.
    const w = Math.min(BAR_MAX_W, Math.round((BAR_W * p.maxHealth) / tuning.PLAYER_MAX_HEALTH));
    const healthKey = `${hp},${w}`;
    if (healthKey !== shownHealth) {
      shownHealth = healthKey;
      const filled = Math.round((w * hp) / p.maxHealth);
      health.clear();
      health.rect(0, 0, w + 2, 6).fill(COLORS.outline);
      health.rect(1, 1, w, 4).fill(COLORS.healthEmpty);
      if (filled > 0) health.rect(1, 1, filled, 4).fill(COLORS.red);
    }
    health.position.set(safe.left + HUD_MARGIN, safe.top + HUD_MARGIN);

    // Dash pips under the health bar. The next charge fills from the bottom as it returns.
    const partial =
      p.dashCharges < p.maxDashCharges
        ? Math.floor((PIP - 2) * (1 - p.dashRecharge / tuning.DASH_RECHARGE))
        : 0;
    // When the row of pips would be longer than the longest health bar, one pip and the number of charges show.
    const compact = p.maxDashCharges * (PIP + 2) - 2 > BAR_MAX_W + 2;
    const pipKey = `${p.dashCharges},${p.maxDashCharges},${partial},${compact}`;
    if (pipKey !== shownPips) {
      shownPips = pipKey;
      pips.clear();
      const shown = compact ? 1 : p.maxDashCharges;
      for (let i = 0; i < shown; i++) {
        const x = i * (PIP + 2);
        pips.rect(x, 0, PIP, PIP).fill(COLORS.outline);
        pips.rect(x + 1, 1, PIP - 2, PIP - 2).fill(COLORS.healthEmpty);
        if (compact ? p.dashCharges > 0 : i < p.dashCharges) pips.rect(x + 1, 1, PIP - 2, PIP - 2).fill(COLORS.dash);
        else if ((compact || i === p.dashCharges) && partial > 0) {
          pips.rect(x + 1, PIP - 1 - partial, PIP - 2, partial).fill(COLORS.dash);
        }
      }
      if (compact) {
        const text = textPixels(String(p.dashCharges));
        pipText.draw(text.width, GLYPH_HEIGHT, [{ text, x: 0, y: 0, scale: 1, color: COLORS.outline }]);
      }
    }
    pips.position.set(safe.left + HUD_MARGIN, safe.top + HUD_MARGIN + BAR_H + PIP_GAP);
    pipText.show(compact);
    pipText.place(pips.x + PIP + 2, pips.y, screenFit);
    const pipsW = compact ? PIP + 2 + textPixels(String(p.dashCharges)).width : p.maxDashCharges * (PIP + 2) - 2;
    if (shownKeys !== state.keys) {
      shownKeys = state.keys;
      const text = textPixels(`X${state.keys}`);
      keyText.draw(text.width, GLYPH_HEIGHT, [{ text, x: 0, y: 0, scale: 1, color: COLORS.outline }]);
    }
    keyIcon.visible = state.keys > 0;
    keyText.show(state.keys > 1);
    keyIcon.position.set(pips.x + pipsW + 5, pips.y);
    keyText.place(keyIcon.x + 16, pips.y, screenFit);
    const barW = Math.min(BOSS_BAR_MAX, viewW > viewH ? viewW - 160 : viewW - 2 * HUD_MARGIN - 4);
    const barY = viewW > viewH ? viewH - safe.bottom - BOSS_BAR_ROOM : safe.top + STAGE_Y + STAGE_H + 4;
    bossView.drawBar(Math.round((viewW - barW) / 2), barY, barW, screenFit, !paused);

    // The time left in the stage; the survival time is the score, and the menus show it.
    drawStage();
    placeFps();
  }

  function placeFps(): void {
    fpsTag.place(stageX, safe.top + STAGE_Y + STAGE_H + 3, screenFit);
  }

  /** Counts the frame, and once a second redraws the readout: frames per second and the longest frame, ms. */
  function tickFps(now: number): void {
    if (fpsLast > 0) fpsLongest = Math.max(fpsLongest, now - fpsLast);
    fpsLast = now;
    fpsFrames++;
    if (fpsSince === 0) fpsSince = now;
    if (now - fpsSince < 1000) return;
    const text = textPixels(`${Math.round((fpsFrames * 1000) / (now - fpsSince))} ${Math.round(fpsLongest)}MS`);
    fpsTag.draw(text.width * FONT_SCALE, GLYPH_HEIGHT * FONT_SCALE, [{ text, x: 0, y: 0, scale: FONT_SCALE, color: COLORS.red }]);
    placeFps();
    fpsSince = now;
    fpsFrames = 0;
    fpsLongest = 0;
  }

  function fps(): number {
    const n = renderTimes.length;
    const span = n > 1 ? renderTimes[n - 1] - renderTimes[0] : 0;
    return span > 0 ? ((n - 1) * 1000) / span : 0;
  }

  function measure(ms: number, now: number): void {
    workAt.push(now);
    workMs.push(ms);
    while (workAt.length > 0 && now - workAt[0] > FPS_WINDOW_MS) {
      workAt.shift();
      workMs.shift();
    }
  }

  function frameTimes(): XmasGameFrameTimes {
    const frames = workMs.length;
    let sum = 0;
    let max = 0;
    for (const ms of workMs) {
      sum += ms;
      max = Math.max(max, ms);
    }
    return { avgMs: frames > 0 ? sum / frames : 0, maxMs: max, frames };
  }

  // The canvas covers the whole host. A hidden probe padded by the safe-area insets tells
  // the HUD where the notch and the home bar are.
  const canvas = app.canvas;
  canvas.classList.add('game-canvas');
  host.appendChild(canvas);
  host.append(...hudTexts.map((t) => t.canvas));
  const probe = document.createElement('div');
  probe.className = 'game-safe';
  probe.setAttribute('aria-hidden', 'true');
  host.appendChild(probe);
  let fitted = '';
  // The canvas offset and scale on the host, CSS px, for placing the thumb rings.
  const screenFit = { left: 0, top: 0, scale: 1 };

  /** Refits the view to the host. The run goes on untouched; only the drawing follows. */
  function layout(): void {
    const w = host.clientWidth;
    const h = host.clientHeight;
    const fit = fitView(w, h, window.devicePixelRatio);
    // A hidden or collapsed host keeps the last fit.
    if (fit.width === 0 || fit.height === 0) return;
    const cs = getComputedStyle(probe);
    const insets: Insets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
    const nextSafe = safeInsets(fit, w, h, insets);
    const key = [fit.width, fit.height, fit.scale, fit.left, fit.top, ...Object.values(nextSafe)].join();
    if (key === fitted) return;
    fitted = key;
    // The last picture of the old level does not fit another view.
    if (warp.entering()) warp.stop();
    if (fit.width !== viewW || fit.height !== viewH) {
      viewW = fit.width;
      viewH = fit.height;
      app.renderer.resize(viewW, viewH);
    }
    safe = nextSafe;
    screenFit.left = fit.left;
    screenFit.top = fit.top;
    screenFit.scale = fit.scale;
    canvas.style.width = `${viewW * fit.scale}px`;
    canvas.style.height = `${viewH * fit.scale}px`;
    canvas.style.left = `${fit.left}px`;
    canvas.style.top = `${fit.top}px`;
    // The upper-right corner, its top level with the health bar's.
    pauseX = viewW - safe.right - HUD_MARGIN - PAUSE_RADIUS;
    pauseY = safe.top + HUD_MARGIN + PAUSE_RADIUS;
    pauseButton.position.set(pauseX, pauseY);
    // The countdown: in the middle in landscape, and in portrait in the middle of the room between the
    // longest health bar and the pause button.
    if (viewW > viewH) {
      stageW = STAGE_LANDSCAPE_W;
      stageX = Math.floor(viewW / 2) - stageW / 2;
    } else {
      const from = safe.left + HUD_MARGIN + BAR_MAX_W + 2;
      const room = pauseX - PAUSE_RADIUS - from;
      stageW = Math.min(STAGE_PORTRAIT_W, room - 2 * PAUSE_GAP);
      stageX = from + Math.floor((room - stageW) / 2);
    }
    // The pause button in CSS px, for its touch area.
    controls.setLayout({
      pauseX: fit.left + pauseX * fit.scale,
      pauseY: fit.top + pauseY * fit.scale,
      pauseRadius: PAUSE_REACH * fit.scale,
    });
    // Redraw now, in the same task as the resize, so no stretched or blank frame shows.
    shownHealth = '';
    shownStage = '';
    shownPips = '';
    dirty = true;
    if (!drawing) draw(lastAlpha, 0, performance.now());
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  observer?.observe(host);
  const viewport = window.visualViewport;
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  viewport?.addEventListener('resize', layout);
  layout();

  // Draw the first frame now, so the canvas is never blank.
  draw(0, 0, performance.now());
  const loop = startLoop(
    {
      update,
      draw,
      isOver: () => state.phase === 'over',
      onOver: report,
      measure,
    },
    OVER_DELAY_MS,
    speed,
  );
  const requestPause = () => options.onPause?.(status());
  controls.onPause = requestPause;
  document.addEventListener('visibilitychange', onVisibility);
  const removeDebug = import.meta.env.DEV
    ? installDebug(state, {
        fps,
        frame: frameTimes,
        view: () => ({ width: viewW, height: viewH }),
        input: () => ({ ...lastInput }),
        stick: () => controls.stick().start,
        arrows: () => shownArrows.map((a) => ({ ...a })),
        portalArrow: () => (portalArrowShown ? { ...portalArrowShown } : null),
        banner: () => ({
          text: bannerText,
          visible: bannerLines.canvas.style.display !== 'none',
          x: banner.x,
          y: banner.y,
          width: bannerWidth,
          height: bannerHeight,
        }),
        alpha: () => player.alpha,
        obstacles: () =>
          shownObstacles.map((o, i) => ({ id: o.id, kind: o.kind, x: o.x, y: o.y, alpha: obstaclePool[i].alpha })),
        snowPatches: () => shownPatches.length,
        scene,
        visit,
        showcase,
        speed: () => speed,
        events: () => [...lastEvents],
        timer: () => shownTime,
        surging: surge.on,
        warping: warp.on,
        give: (item) => giveItem(state, item),
        effects: effects.counts,
        turn: () => turn,
        shaken: () => effects.hit(performance.now()),
        pause: requestPause,
        lapOne: reachLapOne,
      })
    : null;

  let destroyed = false;
  return {
    setPaused(next) {
      if (!destroyed) setPaused(next);
    },
    end() {
      if (destroyed || reported) return;
      retire(state);
      report();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      loop.stop();
      document.removeEventListener('visibilitychange', onVisibility);
      sounds.resume();
      removeDebug?.();
      observer?.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('orientationchange', layout);
      viewport?.removeEventListener('resize', layout);
      controls.destroy();
      probe.remove();
      for (const t of hudTexts) t.canvas.remove();
      app.destroy({ removeView: true }, { children: true });
      effects.destroy();
      surge.destroy();
      warp.destroy();
      portalView.destroy();
      bossView.destroy();
      shrineView.destroy();
      for (const c of [lockedContext, keyContext, nothing]) c.destroy();
      lockedTexture.destroy(true);
      keyTexture.destroy(true);
      hail.destroy();
      for (const c of turnContexts) c.destroy();
      for (const c of heartContexts) c.destroy();
      for (const c of nailDrawings) c.destroy();
      for (const run of runContexts) run.forEach((c) => c.destroy());
      for (const table of [contexts, frozenContexts, enemyContexts, wolfContexts, daggerElfContexts, deerContexts, hunterContexts, shotContexts, itemContexts, lookContexts, ...Object.values(obstacleContexts)]) {
        for (const c of Object.values<GraphicsContext>(table)) c.destroy();
      }
      for (const c of sized.values()) c.destroy();
      for (const c of partContexts.values()) c.destroy();
      for (const c of wagonContexts.values()) c.destroy();
      for (const c of boulderContexts.values()) c.destroy();
      for (const t of boulderTextures) t.destroy(true);
      night.destroy();
      grounds.destroy();
      water.destroy();
      groundTexture?.destroy(true);
      iceTexture?.destroy(true);
      blinkTexture?.destroy(true);
      for (const c of ownedContexts) c.destroy();
    },
  };
}

/**
 * The share of the way from (x0, y0) to (x1, y1) where the segment first lies inside the box,
 * or null when it never does.
 */
function enterAt(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  left: number,
  top: number,
  right: number,
  bottom: number,
): number | null {
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  for (const [p, q] of [
    [-dx, x0 - left],
    [dx, right - x0],
    [-dy, y0 - top],
    [dy, bottom - y0],
  ]) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
  }
  return t0 <= t1 ? t0 : null;
}

/** The copy of a coordinate of the level tile nearest `near`. */
function nearestCopy(v: number, near: number): number {
  return v + Math.round((near - v) / LEVEL_SIZE) * LEVEL_SIZE;
}

/**
 * Moves the joystick under the start point of its thumb, and its knob to its offset.
 * Returns a key that changes when the overlay does.
 */
function stickKey(
  s: StickView,
  stick: Container,
  knob: Container,
  fit: { left: number; top: number; scale: number },
): string {
  if (!s.active || !s.start) return '';
  const kx = Math.round(s.knob.x * STICK.base);
  const ky = Math.round(s.knob.y * STICK.base);
  knob.position.set(kx, ky);
  const x = Math.round((s.start.x - fit.left) / fit.scale);
  const y = Math.round((s.start.y - fit.top) / fit.scale);
  stick.position.set(x, y);
  return `${kx},${ky},${x},${y}`;
}
