// Dev-only playtest handle on `window.__xmasGame`. Only imported behind `import.meta.env.DEV`,
// so the production bundle drops it.
import { tuning, type GameState, type Input } from '../game';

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
  /** Adds `n` snowmen around her, inside the view. Returns how many were added. */
  stress(n: number): number;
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
    }),
    fps: () => ({ fps: sources.fps(), visible: document.visibilityState === 'visible' }),
    frame: () => sources.frame(),
    input: () => sources.input(),
    sticks: () => sources.sticks(),
    stress: (n) => stress(state, n),
  };
  window.__xmasGame = handle;
  return () => {
    if (window.__xmasGame === handle) delete window.__xmasGame;
  };
}

/** Adds `n` snowmen copied from an existing one's shape, 25 to 75 units from her. */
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
    });
  }
  return count;
}
