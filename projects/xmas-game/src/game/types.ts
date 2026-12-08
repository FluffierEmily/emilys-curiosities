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
  /** What kind of enemy it is. M3 adds gingerbread and elves. */
  kind: 'snowman';
  /** A fraction of a point is possible, because damage has fractions. */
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
  /** Snowmen it can still pass through. */
  pierce: number;
  /** Ids of the snowmen it has hit, so that it never hits one twice. */
  hitIds: number[];
  /** Seconds left before it disappears. */
  life: number;
}

export type Chest = Body;

export interface Treat extends Body {
  /** Health that it gives. */
  heal: number;
  /** Seconds left before it disappears. */
  life: number;
}

export type ItemId =
  | 'mocha'
  | 'mate'
  | 'sprouts'
  | 'merci'
  | 'salad'
  | 'weights'
  | 'matcha'
  | 'kaiserschmarrn'
  | 'moro'
  | 'tostones'
  | 'pjs'
  | 'necklace'
  | 'rickyBlue';

/** The numbers that items change. `step` reads these, not the tuning constants. */
export interface Stats {
  /** Her walking speed, units per second. */
  moveSpeed: number;
  maxHealth: number;
  /** Damage of one snowball. */
  damage: number;
  /** Seconds between snowballs. */
  fireInterval: number;
  /** Units that a snowball pushes its target back. */
  knockback: number;
  /** Extra snowmen that a snowball passes through. */
  pierce: number;
  /** Health she regains each second. */
  regen: number;
  /** The most dashes she can hold. */
  dashCharges: number;
  /** Revives left. */
  revivesLeft: number;
  /** Copies of Ricky & Blue. At 1 or more the curl release is a blast. */
  blastLevel: number;
}

/** What happened in the last step. */
export type GameEvent =
  | { type: 'chestSpawned'; id: number; x: number; y: number }
  | { type: 'itemFound'; item: ItemId }
  | { type: 'treatDropped'; id: number; x: number; y: number }
  | { type: 'healed'; amount: number }
  | { type: 'revived' }
  | { type: 'blast'; radius: number };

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
  /** Chests that wait for her. */
  chests: Chest[];
  /** Healing treats on the ground. */
  treats: Treat[];
  /** How many copies of each item she holds. */
  items: Record<ItemId, number>;
  stats: Stats;
  /** What happened in the last step. `step` clears it at its start. */
  events: GameEvent[];
  /** Total damage that she has taken in the run. */
  damageTaken: number;
  /** Seconds until the next chest. */
  chestTimer: number;
  /** Damage taken at which the next Ricky & Blue copy drops. */
  nextRickyBlue: number;
  /** Seconds left in which she takes no damage, after a revive. */
  protectionTimer: number;
}
