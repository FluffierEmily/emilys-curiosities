import { ITEM_IDS, ITEMS, giveItem, heal } from './items';
import type { Tier } from './items';
import { random, randomBetween } from './random';
import { freeSpot, groundKindAt, type Point } from './terrain';
import * as T from './tuning';
import type { Chest, GameState, ItemId } from './types';

/** Places it tries to find one where she can stay, on the lake. */
const SPOT_TRIES = 40;

/** Seconds from now until the next chest. */
function drawChestTimer(state: GameState): number {
  return randomBetween(state, T.CHEST_INTERVAL_MIN, T.CHEST_INTERVAL_MAX);
}

/** The tier of a chest: common 70%, rare 25%, legendary 5%. */
export function rollTier(state: GameState): Tier {
  const r = random(state);
  if (r < T.CHEST_COMMON_CHANCE) return 'common';
  if (r < T.CHEST_COMMON_CHANCE + T.CHEST_RARE_CHANCE) return 'rare';
  return 'legendary';
}

/** The item of a chest: a tier roll, then a random item of that tier. Ricky & Blue is never in the pool. */
export function rollItem(state: GameState): ItemId {
  const tier = rollTier(state);
  const pool = ITEM_IDS.filter(
    (id) => ITEMS[id].tier === tier && id !== 'rickyBlue',
  );
  return pool[Math.floor(random(state) * pool.length)]!;
}

/** A legendary item, for a locked chest. */
function rollLegendary(state: GameState): ItemId {
  const pool = ITEM_IDS.filter((id) => ITEMS[id].tier === 'legendary' && id !== 'rickyBlue');
  return pool[Math.floor(random(state) * pool.length)]!;
}

/** Chests that need no key. A locked one is no goal while she has none. */
function openChestsLeft(state: GameState): number {
  let n = 0;
  for (const c of state.chests) if (!c.locked) n++;
  return n;
}

/** Counts the chest timer down, and puts a new chest near her when it runs out. */
export function spawnChests(state: GameState, dt: number): void {
  state.chestTimer = Math.max(0, state.chestTimer - dt);
  if (state.chestTimer > 0) return;
  if (openChestsLeft(state) >= T.CHEST_LIMIT) {
    // At the limit, the farthest chest goes if it is far enough and she has not begun to thaw it.
    // If there is none, the timer waits at zero.
    const { player } = state;
    let far = -1;
    let farSq = T.CHEST_REMOVE_DISTANCE ** 2;
    state.chests.forEach((c, i) => {
      if (c.locked || (c.ice !== undefined && c.ice < 1)) return;
      const sq = (c.x - player.x) ** 2 + (c.y - player.y) ** 2;
      if (sq > farSq) {
        farSq = sq;
        far = i;
      }
    });
    if (far < 0) return;
    state.chests.splice(far, 1);
  }
  placeChest(state);
}

/**
 * Puts a chest near her at once when none is on the map, so that she always has one to pick up.
 * An infinite timer turns the chests off, for the scenes of the engine and the tests.
 */
export function ensureChest(state: GameState): void {
  if (openChestsLeft(state) === 0 && state.chestTimer !== Infinity) placeChest(state);
}

/** True when she can stay at the place: on the lake, the thin ice would break under her before a present thaws. */
function holdsHer(state: GameState, spot: Point): boolean {
  if (state.biome !== 'lake') return true;
  if (groundKindAt(state, spot.x, spot.y) === 'thinIce') return false;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const x = spot.x + Math.cos(a) * T.THAW_SAFE_GROUND;
    const y = spot.y + Math.sin(a) * T.THAW_SAFE_GROUND;
    if (groundKindAt(state, x, y) === 'thinIce') return false;
  }
  return true;
}

/** A free place one or two screens away from her. */
function drawSpot(state: GameState): Point {
  const angle = random(state) * Math.PI * 2;
  const distance = randomBetween(
    state,
    T.CHEST_DISTANCE_MIN,
    T.CHEST_DISTANCE_MAX,
  );
  return freeSpot(
    state,
    state.player.x + Math.cos(angle) * distance,
    state.player.y + Math.sin(angle) * distance,
    T.CHEST_RADIUS,
  );
}

/** Puts a new frozen present one or two screens away from her, and starts the timer of the next one. */
function placeChest(state: GameState): void {
  let spot = drawSpot(state);
  for (let i = 0; i < SPOT_TRIES && !holdsHer(state, spot); i++) spot = drawSpot(state);
  const chest: Chest = {
    id: state.nextId++,
    x: spot.x,
    y: spot.y,
    radius: T.CHEST_RADIUS,
    ice: 1,
  };
  state.chests.push(chest);
  state.events.push({
    type: 'chestSpawned',
    id: chest.id,
    x: chest.x,
    y: chest.y,
  });
  state.chestTimer = drawChestTimer(state);
}

/**
 * A defeated hunter leaves a chest, also when the field already holds the most. The timer of the
 * others goes on. It is not frozen: the fight was the work.
 */
export function dropChest(state: GameState, x: number, y: number, locked = false): void {
  const spot = freeSpot(state, x, y, T.CHEST_RADIUS);
  const chest: Chest = { id: state.nextId++, x: spot.x, y: spot.y, radius: T.CHEST_RADIUS, ...(locked && { locked }) };
  state.chests.push(chest);
  state.events.push({ type: 'chestSpawned', id: chest.id, x: chest.x, y: chest.y });
}

/** True while she thaws the present: she is inside its ring and not curled up. */
export function isThawing(state: GameState, c: Chest): boolean {
  const { player } = state;
  if (c.ice === undefined || player.curled) return false;
  return (c.x - player.x) ** 2 + (c.y - player.y) ** 2 <= T.THAW_RADIUS ** 2;
}

/**
 * A frozen present thaws while she stays in its ring, keeps what has thawed when she leaves, and
 * opens when no ice is left. Any other opens when she walks into it. It gives one item and is gone.
 */
export function openChests(state: GameState, dt: number): void {
  const { player } = state;
  // A timer at zero at the limit is a timer that waits.
  const waiting =
    state.chestTimer === 0 && openChestsLeft(state) >= T.CHEST_LIMIT;
  const chests = state.chests;
  let kept = 0;
  for (let i = 0; i < chests.length; i++) {
    const c = chests[i]!;
    const reach = player.radius + c.radius;
    let opens: boolean;
    if (c.ice === undefined) {
      opens = (c.x - player.x) ** 2 + (c.y - player.y) ** 2 <= reach * reach;
      if (c.locked) {
        if (opens && state.keys === 0 && !c.refused) state.events.push({ type: 'keyMissing' });
        c.refused = opens;
        opens &&= state.keys > 0;
        if (opens) state.keys--;
      }
    } else {
      if (isThawing(state, c)) c.ice -= dt / (T.THAW_TIME + T.THAW_TIME_STEP * state.thawed);
      opens = c.ice <= 1e-9;
      if (opens) state.thawed++;
    }
    if (!opens) {
      chests[kept++] = c;
      continue;
    }
    giveItem(state, c.locked ? rollLegendary(state) : rollItem(state));
  }
  chests.length = kept;
  // A chest opened at the limit starts a new timer.
  if (waiting && openChestsLeft(state) < T.CHEST_LIMIT) {
    state.chestTimer = drawChestTimer(state);
  }
}

/** A defeated enemy may drop a healing treat: a tougher enemy drops one more often. */
export function maybeDropTreat(
  state: GameState,
  x: number,
  y: number,
  fullHealth: number,
): void {
  if (state.treats.length >= T.TREAT_LIMIT) return;
  if (random(state) >= T.TREAT_CHANCE_PER_HEALTH * fullHealth) return;
  const spot = freeSpot(state, x, y, T.TREAT_RADIUS);
  x = spot.x;
  y = spot.y;
  const treat = {
    id: state.nextId++,
    x,
    y,
    radius: T.TREAT_RADIUS,
    heal: T.TREAT_HEAL,
    life: T.TREAT_LIFE,
  };
  state.treats.push(treat);
  state.events.push({ type: 'treatDropped', id: treat.id, x, y });
}

/**
 * Treats run out of life. A treat inside the magnet reach flies to her, and she takes it when it
 * touches her. While her health is full the magnet does not pull and she takes none.
 */
export function updateTreats(state: GameState, dt: number): void {
  const { player } = state;
  const treats = state.treats;
  let kept = 0;
  for (let i = 0; i < treats.length; i++) {
    const t = treats[i]!;
    t.life -= dt;
    if (t.life <= 0) continue;
    // Each treat reads her health again: a treat taken before this one may have filled it.
    if (player.health >= player.maxHealth) {
      treats[kept++] = t;
      continue;
    }
    const reach = player.radius + t.radius;
    let dx = player.x - t.x;
    let dy = player.y - t.y;
    let d = Math.hypot(dx, dy);
    if (d > reach && d <= T.TREAT_MAGNET_REACH) {
      const move = Math.min(T.TREAT_MAGNET_SPEED * dt, d);
      t.x += (dx / d) * move;
      t.y += (dy / d) * move;
      dx = player.x - t.x;
      dy = player.y - t.y;
      d = Math.hypot(dx, dy);
    }
    if (d > reach) {
      treats[kept++] = t;
      continue;
    }
    heal(state, t.heal);
  }
  treats.length = kept;
}
