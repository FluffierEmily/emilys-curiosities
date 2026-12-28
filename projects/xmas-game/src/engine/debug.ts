// Dev-only playtest handle on `window.__xmasGame`. Only imported behind `import.meta.env.DEV`,
// so the production bundle drops it.
import {
  tuning,
  type Biome,
  announceHunter,
  type GameEvent,
  type GameState,
  type HunterKind,
  type Input,
  type ItemId,
  type ObstacleKind,
  type Stats,
} from '../game';
import type { EffectCounts, HitLook } from './effects';

export interface XmasGameSnapshot {
  phase: GameState['phase'];
  time: number;
  health: number;
  maxHealth: number;
  /** Live snowmen. */
  enemies: number;
  /** Live snowballs. */
  snowballs: number;
  defeated: number;
  spawned: number;
  playerX: number;
  playerY: number;
  /** View size in world units, which follows the screen. */
  viewWidth: number;
  viewHeight: number;
  dashCharges: number;
  curled: boolean;
  curlCharge: number;
  /** Unit vector of her last throw. */
  throwX: number;
  throwY: number;
  burstTimer: number;
  /** The chests that wait for her; the length is the count. */
  chests: { id: number; x: number; y: number }[];
  /** Live healing treats. */
  treats: number;
  /** A copy of the count of each item she holds. */
  items: Record<ItemId, number>;
  /** A copy of the numbers that items change. */
  stats: Stats;
  damageTaken: number;
  biome: GameState['biome'];
  lap: number;
  /** Stages that she has finished. */
  stage: number;
  stageTime: number;
  /** Live counts of what the elves threw, of the zones, and of the cars. */
  shots: number;
  zones: number;
  cars: number;
  /** True while the portal of the stage is open. */
  portalOpen: boolean;
  /** The factor of the game clock from `?speed=`; 1 is real time. */
  speed: number;
}

/** The edge arrow that points at the open portal, world units from the view's top-left; `angle` in radians. */
export interface XmasGamePortalArrow {
  x: number;
  y: number;
  angle: number;
}

/** An edge arrow on the screen, world units from the view's top-left; `angle` in radians. */
export interface XmasGameArrow {
  x: number;
  y: number;
  angle: number;
  /** The id of the chest it points at. */
  chest: number;
}

/** Work time of the frames in the last 3 s, ms. */
export interface XmasGameFrameTimes {
  avgMs: number;
  maxMs: number;
  /** Frames measured. */
  frames: number;
}

/** What the engine lends the handle. */
export interface DebugSources {
  fps(): number;
  frame(): XmasGameFrameTimes;
  view(): { width: number; height: number };
  input(): Input;
  sticks(): XmasGameSticks;
  curlButton(): XmasGameCurlButton;
  arrows(): XmasGameArrow[];
  portalArrow(): XmasGamePortalArrow | null;
  banner(): XmasGameBanner;
  alpha(): number;
  obstacles(): XmasGameObstacle[];
  snowPatches(): number;
  events(): GameEvent[];
  timer(): string;
  surging(): boolean;
  warping(): boolean;
  give(item: ItemId): void;
  effects(): EffectCounts;
  turn(): number;
  shaken(): HitLook;
  scene(biome?: Biome): void;
  visit(biome: Biome, x: number, y: number): void;
  showcase(kind: XmasGameShowcase): void;
  speed(): number;
  pause(): void;
  lapOne(): void;
}

/** What `showcase` stages: the ice codes on the lake, a tram in Dresden, a blast and a warned car in the suburb, and the hunters that come everywhere or those of the map. */
export type XmasGameShowcase = 'ice' | 'tram' | 'blast' | 'hunters' | 'mapHunters';

/** The item banner: the name it holds, whether it shows, and its box in world units from the view's top-left. */
export interface XmasGameBanner {
  text: string;
  visible: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** An obstacle that the engine draws: its base in world units, and the opacity of its drawing. */
export interface XmasGameObstacle {
  id: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  /** Below 1 while a tall solid is see-through. */
  alpha: number;
}

/** The curl button's centre and the radius of its touch area, world units from the view's top-left. */
export interface XmasGameCurlButton {
  x: number;
  y: number;
  radius: number;
}

/** Where each joystick's thumb went down, CSS px from the play area's top-left. Null when idle. */
export interface XmasGameSticks {
  move: { x: number; y: number } | null;
  aim: { x: number; y: number } | null;
}

export interface XmasGameDebug {
  /** A plain copy of the run's main numbers. */
  state(): XmasGameSnapshot;
  /** Average rendered frames per second over the last 3 s, and whether the page is visible. */
  fps(): { fps: number; visible: boolean };
  /** Average and largest work time (update and draw) of one frame over the last 3 s, ms. */
  frame(): XmasGameFrameTimes;
  /** The last input the engine gave to `step`. */
  input(): Input;
  /** Where each active joystick's thumb went down, where its faint ring is drawn. */
  sticks(): XmasGameSticks;
  /** Where the curl button sits now; it follows the screen's orientation. */
  curlButton(): XmasGameCurlButton;
  /** The edge arrows on show, one for each chest off the screen. */
  arrows(): XmasGameArrow[];
  /** The edge arrow of the portal, or null while the portal is shut or on the screen. */
  portalArrow(): XmasGamePortalArrow | null;
  /** The banner: an item, the start of a stage, or the open portal. */
  banner(): XmasGameBanner;
  /** Her sprite's alpha: below 1 in the blinks while a revive protects her. */
  alpha(): number;
  /** The obstacles drawn around the view, without the broken ones. */
  obstacles(): XmasGameObstacle[];
  /** How many snow patches of the lake are drawn around the view. */
  snowPatches(): number;
  /** The game events of every step since the last drawn frame that ran a step. */
  events(): GameEvent[];
  /** The time left in the stage, as the HUD shows it. */
  timer(): string;
  /** True while the power surge of a new item shows round her. */
  surging(): boolean;
  /** True while the whirl of a portal shows. */
  warping(): boolean;
  /** Opens the portal at her right, a short walk away. */
  portal(): void;
  /** Gives her one copy of an item, with its banner and its surge. */
  give(item: ItemId): void;
  /** How many enemies show a flame, how many bleed, and how many are dazed, the spots of blood and the sparks on show, and the heavy hits so far. */
  effects(): EffectCounts;
  /** Which way she shows: 0 right, 1 down, 2 left, or 3 up. */
  turn(): number;
  /** How far the last heavy hit moves the screen now, and the opacity of the red over it. */
  shaken(): HitLook;
  /**
   * Stages one picture of `biome` (the forest by default) for a screenshot, held still for
   * 10 s: every M2 drawing (a chest on and one off the screen with its arrow, a treat, items,
   * the banner, and her protection), one of each enemy kind of the biome, two shots in flight,
   * the portal off the screen with its arrow, and the attacks of the biome. It moves her to a
   * fixed place of the layout that shows the biome's three obstacle kinds, one branch broken
   * away, and the snowman behind a tall solid; hail in the forest and the lake, and snow
   * patches on the ice of the lake.
   */
  scene(biome?: Biome): void;
  /**
   * Puts her at (x, y) of `biome` on a clean field, whole and protected, and holds the run
   * still for 10 s, for a screenshot of a place of the level.
   */
  visit(biome: Biome, x: number, y: number): void;
  /**
   * After `visit`, stages one drawing near her for a screenshot: `ice` sets cells of every ice
   * code in a row near her and reports them changed; `tram` puts a tram on the nearest rails beside
   * her; `blast` sets off the nearest pump in mid-flash, gives the next one two hits, and warns a
   * car along the nearest bend of a road; `hunters` puts the hunters that come everywhere
   * round her, and `mapHunters` those of the biome.
   */
  showcase(kind: XmasGameShowcase): void;
  /** Adds `n` snowmen around her, inside the view, and 10 zones, 20 shots, and 30 claim forms. Returns how many snowmen were added. */
  stress(n: number): number;
  /** Announces a hunter, which arrives 2 seconds later, as a mark of the countdown does. */
  hunter(kind: HunterKind): void;
  /** Does what the pause button does: asks for the pause menu. */
  pause(): void;
  /** Does what the end of lap 1 does: the run holds still and reports it, once in a run. */
  lapOne(): void;
}

declare global {
  interface Window {
    /** Present in dev builds while a run is live. */
    __xmasGame?: XmasGameDebug;
  }
}

/** Installs the handle for one run. Returns a function that removes it. */
export function installDebug(state: GameState, sources: DebugSources): () => void {
  const handle: XmasGameDebug = {
    state: () => ({
      phase: state.phase,
      time: state.time,
      health: state.player.health,
      maxHealth: state.player.maxHealth,
      enemies: state.enemies.length,
      snowballs: state.snowballs.length,
      defeated: state.defeated,
      spawned: state.spawned,
      playerX: state.player.x,
      playerY: state.player.y,
      viewWidth: sources.view().width,
      viewHeight: sources.view().height,
      dashCharges: state.player.dashCharges,
      curled: state.player.curled,
      curlCharge: state.player.curlCharge,
      throwX: state.player.throwX,
      throwY: state.player.throwY,
      burstTimer: state.player.burstTimer,
      chests: state.chests.map((c) => ({ id: c.id, x: c.x, y: c.y })),
      treats: state.treats.length,
      items: { ...state.items },
      stats: { ...state.stats },
      damageTaken: state.damageTaken,
      biome: state.biome,
      lap: state.lap,
      stage: state.stage,
      stageTime: state.stageTime,
      shots: state.shots.length,
      zones: state.zones.length,
      cars: state.cars.length,
      portalOpen: state.portal !== null,
      speed: sources.speed(),
    }),
    fps: () => ({ fps: sources.fps(), visible: document.visibilityState === 'visible' }),
    frame: () => sources.frame(),
    input: () => sources.input(),
    sticks: () => sources.sticks(),
    curlButton: () => sources.curlButton(),
    arrows: () => sources.arrows(),
    portalArrow: () => sources.portalArrow(),
    banner: () => sources.banner(),
    alpha: () => sources.alpha(),
    obstacles: () => sources.obstacles(),
    snowPatches: () => sources.snowPatches(),
    scene: (biome) => sources.scene(biome),
    visit: (biome, x, y) => sources.visit(biome, x, y),
    showcase: (kind) => sources.showcase(kind),
    events: () => sources.events(),
    timer: () => sources.timer(),
    surging: () => sources.surging(),
    warping: () => sources.warping(),
    portal: () => {
      state.portal = { id: state.nextId++, x: state.player.x + 40, y: state.player.y, radius: tuning.PORTAL_RADIUS };
    },
    give: (item) => sources.give(item),
    effects: () => sources.effects(),
    turn: () => sources.turn(),
    shaken: () => sources.shaken(),
    stress: (n) => stress(state, n),
    hunter: (kind) => announceHunter(state, kind),
    pause: () => sources.pause(),
    lapOne: () => sources.lapOne(),
  };
  window.__xmasGame = handle;
  return () => {
    if (window.__xmasGame === handle) delete window.__xmasGame;
  };
}

/** Adds `n` snowmen copied from an existing one's shape, 25 to 75 units from her, and with them 10 zones, 20 shots, and 30 claim forms. */
export function stress(state: GameState, n: number): number {
  const count = Math.max(0, Math.min(1000, Math.floor(n) || 0));
  const template = state.enemies[0];
  const radius = template?.radius ?? tuning.SNOWMAN_RADIUS;
  const health = template?.maxHealth ?? tuning.SNOWMAN_BASE_HEALTH;
  const { player } = state;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 25 + Math.random() * 50;
    state.enemies.push({
      id: state.nextId++,
      x: player.x + Math.cos(angle) * dist,
      y: player.y + Math.sin(angle) * dist,
      radius,
      health,
      maxHealth: health,
      facingX: -Math.cos(angle),
      facingY: -Math.sin(angle),
      hitTimer: 0,
      throwTimer: 0,
      kind: 'snowman',
    });
  }
  // A crowded scene: also 10 zones, 20 shots, and 30 claim forms near her.
  const near = (): { x: number; y: number; angle: number } => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 25 + Math.random() * 50;
    return { x: player.x + Math.cos(angle) * dist, y: player.y + Math.sin(angle) * dist, angle };
  };
  for (let i = 0; i < 10 && count > 0; i++) {
    const { x, y } = near();
    state.zones.push({ id: state.nextId++, kind: 'puddle', x, y, radius: tuning.PUDDLE_RADIUS, warn: 0, life: tuning.PUDDLE_LIFE });
  }
  for (let i = 0; i < 20 && count > 0; i++) {
    const { x, y, angle } = near();
    state.shots.push({
      id: state.nextId++,
      kind: 'ornament',
      x,
      y,
      radius: tuning.SHOT_RADIUS,
      vx: -Math.cos(angle) * tuning.SHOT_SPEED,
      vy: -Math.sin(angle) * tuning.SHOT_SPEED,
      damage: 0,
      life: tuning.SHOT_LIFETIME,
    });
  }
  for (let i = 0; i < 30 && count > 0; i++) {
    const { x, y, angle } = near();
    state.enemies.push({
      id: state.nextId++,
      kind: 'form',
      x,
      y,
      radius: tuning.FORM_RADIUS,
      health: tuning.FORM_HEALTH,
      maxHealth: tuning.FORM_HEALTH,
      facingX: -Math.cos(angle),
      facingY: -Math.sin(angle),
      hitTimer: 0,
      throwTimer: 0,
    });
  }
  return count;
}
