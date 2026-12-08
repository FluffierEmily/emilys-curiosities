export type Phase = 'playing' | 'over';

/** Movement input. Length 0 to 1; `step` clamps longer vectors. */
export interface Input {
  moveX: number;
  moveY: number;
}

interface Body {
  /** Stable id, unique within a run. */
  id: number;
  x: number;
  y: number;
  radius: number;
}

export interface Player extends Body {
  health: number;
  maxHealth: number;
  /** Unit vector of the last movement direction. */
  facingX: number;
  facingY: number;
  /** Seconds left of the hit flash; above 0 while taking damage. */
  hurtTimer: number;
}

export interface Snowman extends Body {
  health: number;
  maxHealth: number;
  /** Unit vector toward the player. */
  facingX: number;
  facingY: number;
}

export interface Snowball extends Body {
  vx: number;
  vy: number;
  damage: number;
  /** Seconds left before it disappears. */
  life: number;
}

export interface GameState {
  phase: Phase;
  /** Survival time in seconds. */
  time: number;
  /** Enemies defeated. */
  defeated: number;
  player: Player;
  enemies: Snowman[];
  snowballs: Snowball[];
  /** Seeded random number generator state. */
  rng: number;
  /** Seconds until the next snowball may fire. */
  fireTimer: number;
  /** Spawns owed; whole numbers spawn an enemy. */
  spawnBudget: number;
  /** Snowmen spawned so far. */
  spawned: number;
  /** Current snowman walking speed, units per second. */
  enemySpeed: number;
  nextId: number;
}
