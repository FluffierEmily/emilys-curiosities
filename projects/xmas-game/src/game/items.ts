import * as T from './tuning';
import type { GameState, ItemId, Stats } from './types';

export type Tier = 'common' | 'rare' | 'legendary';

/** What each copy of an item adds. Shares of the same kind add up. */
export interface ItemEffect {
  moveSpeed?: number;
  maxHealth?: number;
  /** Health she heals when she gets the copy. */
  heal?: number;
  damage?: number;
  fireRate?: number;
  knockback?: number;
  dashCharges?: number;
  pierce?: number;
  regen?: number;
  revives?: number;
  blast?: number;
  /** Damage a second of a burn, and of a bleed, as a share of a snowball's damage. */
  burn?: number;
  bleed?: number;
  /** Snowballs added to each throw. */
  extraBalls?: number;
  /** Damage taken off each hit of an enemy, but not off a hazard. */
  armor?: number;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  tier: Tier;
  effect: ItemEffect;
}

export const ITEMS: Record<ItemId, ItemDef> = {
  mocha: {
    id: 'mocha',
    name: 'Mocha',
    tier: 'common',
    effect: { moveSpeed: T.MOCHA_SPEED },
  },
  mate: {
    id: 'mate',
    name: 'Mate',
    tier: 'rare',
    effect: { moveSpeed: T.MATE_SPEED },
  },
  sprouts: {
    id: 'sprouts',
    name: 'Sprouts',
    tier: 'common',
    effect: { maxHealth: T.SPROUTS_HEALTH, heal: T.SPROUTS_HEALTH },
  },
  merci: {
    id: 'merci',
    name: 'Merci chocolates',
    tier: 'common',
    effect: { damage: T.MERCI_DAMAGE },
  },
  salad: {
    id: 'salad',
    name: 'Potato-carrot salad',
    tier: 'common',
    effect: { fireRate: T.SALAD_FIRE_RATE },
  },
  weights: {
    id: 'weights',
    name: 'Weights',
    tier: 'common',
    effect: { knockback: T.WEIGHTS_KNOCKBACK },
  },
  matcha: {
    id: 'matcha',
    name: 'Matcha latte',
    tier: 'rare',
    effect: { dashCharges: 1 },
  },
  kaiserschmarrn: {
    id: 'kaiserschmarrn',
    name: 'Kaiserschmarrn',
    tier: 'legendary',
    effect: { damage: T.KAISERSCHMARRN_DAMAGE },
  },
  moro: {
    id: 'moro',
    name: 'Moro de guandules',
    tier: 'legendary',
    effect: { fireRate: T.MORO_FIRE_RATE },
  },
  tostones: {
    id: 'tostones',
    name: 'Tostones',
    tier: 'rare',
    effect: { pierce: 1 },
  },
  pjs: {
    id: 'pjs',
    name: 'Christmas PJs',
    tier: 'rare',
    effect: { regen: T.PJS_REGEN },
  },
  airFryer: {
    id: 'airFryer',
    name: 'Air fryer',
    tier: 'rare',
    effect: { burn: T.BURN_DAMAGE },
  },
  razor: {
    id: 'razor',
    name: "Women's razor",
    tier: 'rare',
    effect: { bleed: T.BLEED_DAMAGE },
  },
  lintRoller: {
    id: 'lintRoller',
    name: 'Lint roller',
    tier: 'rare',
    effect: { extraBalls: 1 },
  },
  heatedBlanket: {
    id: 'heatedBlanket',
    name: 'Heated blanket',
    tier: 'rare',
    effect: { armor: T.HEATED_BLANKET_ARMOR },
  },
  necklace: {
    id: 'necklace',
    name: 'Heart necklace',
    tier: 'legendary',
    effect: { revives: 1 },
  },
  rickyBlue: {
    id: 'rickyBlue',
    name: 'Ricky & Blue',
    tier: 'legendary',
    effect: { blast: 1 },
  },
};

export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** The count of each item, all zero. */
export function emptyItems(): Record<ItemId, number> {
  return Object.fromEntries(ITEM_IDS.map((id) => [id, 0])) as Record<
    ItemId,
    number
  >;
}

/** The stats of a run with no items. */
export function baseStats(): Stats {
  return {
    moveSpeed: T.PLAYER_SPEED,
    maxHealth: T.PLAYER_MAX_HEALTH,
    damage: T.SNOWBALL_DAMAGE,
    fireInterval: T.FIRE_INTERVAL,
    knockback: 0,
    pierce: 0,
    regen: 0,
    dashCharges: T.DASH_MAX_CHARGES,
    revivesLeft: 0,
    blastLevel: 0,
    burn: 0,
    bleed: 0,
    extraBalls: 0,
    armor: 0,
  };
}

/** Total of one effect over all the copies she holds. */
function total(state: GameState, key: keyof ItemEffect): number {
  let sum = 0;
  for (const id of ITEM_IDS) sum += (ITEMS[id].effect[key] ?? 0) * state.items[id];
  return sum;
}

/** Heals her by up to `amount`, and reports what it healed unless `report` is false. */
export function heal(state: GameState, amount: number, report = true): void {
  const { player } = state;
  const before = player.health;
  player.health = Math.min(player.maxHealth, player.health + amount);
  if (report && player.health > before) {
    state.events.push({ type: 'healed', amount: player.health - before });
  }
}

/**
 * Gives her one copy of an item. Shares of the same kind add up over all the
 * copies. Used by chests, by the Ricky & Blue drop, and by tests.
 */
export function giveItem(state: GameState, id: ItemId): void {
  const { player, stats } = state;
  const effect = ITEMS[id].effect;
  state.items[id]++;
  stats.moveSpeed = T.PLAYER_SPEED * (1 + total(state, 'moveSpeed'));
  stats.maxHealth = T.PLAYER_MAX_HEALTH + total(state, 'maxHealth');
  stats.damage = T.SNOWBALL_DAMAGE * (1 + total(state, 'damage'));
  stats.fireInterval = T.FIRE_INTERVAL / (1 + total(state, 'fireRate'));
  stats.knockback = total(state, 'knockback');
  stats.pierce = total(state, 'pierce');
  stats.regen = total(state, 'regen');
  stats.dashCharges = T.DASH_MAX_CHARGES + total(state, 'dashCharges');
  stats.blastLevel = total(state, 'blast');
  stats.burn = total(state, 'burn');
  stats.bleed = total(state, 'bleed');
  stats.extraBalls = total(state, 'extraBalls');
  stats.armor = total(state, 'armor');
  stats.revivesLeft += effect.revives ?? 0;
  player.maxHealth = stats.maxHealth;
  player.maxDashCharges = stats.dashCharges;
  player.dashCharges += effect.dashCharges ?? 0;
  state.events.push({ type: 'itemFound', item: id });
  if (effect.heal) heal(state, effect.heal);
}

/** Gives her one Ricky & Blue copy for each 100 damage she has taken. */
export function dropRickyBlue(state: GameState): void {
  while (state.damageTaken >= state.nextRickyBlue) {
    state.nextRickyBlue += T.RICKY_BLUE_DAMAGE_STEP;
    giveItem(state, 'rickyBlue');
  }
}

/**
 * At zero health with a revive left: she returns to full health, snowmen close
 * to her are pushed back, and she takes no damage for a moment. Returns true if
 * she revived.
 */
export function tryRevive(state: GameState): boolean {
  const { player, stats } = state;
  if (stats.revivesLeft <= 0) return false;
  stats.revivesLeft--;
  player.health = player.maxHealth;
  player.coastX = 0;
  player.coastY = 0;
  player.dashTimer = 0;
  player.slideTimer = 0;
  player.vx = 0;
  player.vy = 0;
  state.protectionTimer = T.REVIVE_PROTECTION;
  for (const e of state.enemies) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > T.REVIVE_RADIUS || e.boss) continue;
    const nx = d > 1e-6 ? dx / d : 1;
    const ny = d > 1e-6 ? dy / d : 0;
    e.x += nx * T.REVIVE_PUSH;
    e.y += ny * T.REVIVE_PUSH;
  }
  state.events.push({ type: 'revived' });
  return true;
}
