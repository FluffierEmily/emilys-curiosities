// Dev-only playtest handle on `window.__xmasGame`. Only imported behind `import.meta.env.DEV`,
// so the production bundle drops it.
import { tuning, type GameState } from '../game';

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
}

export interface XmasGameDebug {
  /** A plain copy of the run's main numbers. */
  state(): XmasGameSnapshot;
  /** Average rendered frames per second over the last 3 s, and whether the page is visible. */
  fps(): { fps: number; visible: boolean };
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
export function installDebug(state: GameState, fps: () => number): () => void {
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
    }),
    fps: () => ({ fps: fps(), visible: document.visibilityState === 'visible' }),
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
    });
  }
  return count;
}
