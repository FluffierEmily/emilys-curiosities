export type Phase = 'playing' | 'over';

/** The input for one step. The engine builds it, and `step` reads it. */
export interface Input {
  /** Movement. Length 0 to 1; `step` clamps longer vectors. */
  moveX: number;
  moveY: number;
  /** Aim. Length 0 to 1. A zero vector means no aim: she throws at the nearest snowman. */
  aimX: number;
  aimY: number;
  /** True in the one step where the dash was pressed. */
  dash: boolean;
  /** True in every step while the curl is held. */
  curl: boolean;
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
  /** Dashes left. */
  dashCharges: number;
  /** The most dashes she can hold. */
  maxDashCharges: number;
  /** Seconds until the next dash charge returns. 0 when full. */
  dashRecharge: number;
  /** Seconds left of the dash in progress. 0 when she is not dashing. */
  dashTimer: number;
  /** True while she is curled up. */
  curled: boolean;
  /** Charge of the curl, 0 to 1. */
  curlCharge: number;
  /** Seconds left of the push after a curl. */
  burstTimer: number;
  /** Reach of the push after a curl, in units. 0 when no push is showing. */
  burstRadius: number;
  /** Unit vector of her last throw. */
  throwX: number;
  throwY: number;
}

export interface Snowman extends Body {
  health: number;
  maxHealth: number;
  /** Unit vector toward the player. */
  facingX: number;
  facingY: number;
  /** Seconds left of the hit flash. */
  hitTimer: number;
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
