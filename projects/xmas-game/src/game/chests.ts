import { ITEM_IDS, ITEMS, giveItem, heal } from './items';
import type { Tier } from './items';
import { random, randomBetween } from './random';
import { freeSpot } from './terrain';
import * as T from './tuning';
import type { GameState, ItemId } from './types';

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

/** Counts the chest timer down, and puts a new chest near her when it runs out. */
export function spawnChests(state: GameState, dt: number): void {
  state.chestTimer = Math.max(0, state.chestTimer - dt);
  if (state.chestTimer > 0) return;
  if (state.chests.length >= T.CHEST_LIMIT) {
    // At the limit, the farthest chest goes if it is far enough. If none is, the timer waits at zero.
    const { player } = state;
    let far = -1;
    let farSq = T.CHEST_REMOVE_DISTANCE ** 2;
    state.chests.forEach((c, i) => {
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
  if (state.chests.length === 0 && state.chestTimer !== Infinity) placeChest(state);
}

/** Puts a new chest one or two screens away from her, and starts the timer of the next one. */
function placeChest(state: GameState): void {
  const angle = random(state) * Math.PI * 2;
  const distance = randomBetween(
    state,
    T.CHEST_DISTANCE_MIN,
    T.CHEST_DISTANCE_MAX,
  );
  const spot = freeSpot(
    state,
    state.player.x + Math.cos(angle) * distance,
    state.player.y + Math.sin(angle) * distance,
    T.CHEST_RADIUS,
  );
  const chest = {
    id: state.nextId++,
    x: spot.x,
    y: spot.y,
    radius: T.CHEST_RADIUS,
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

/** A defeated hunter leaves a chest, also when the field already holds the most. The timer of the others goes on. */
export function dropChest(state: GameState, x: number, y: number): void {
  const spot = freeSpot(state, x, y, T.CHEST_RADIUS);
  const chest = { id: state.nextId++, x: spot.x, y: spot.y, radius: T.CHEST_RADIUS };
  state.chests.push(chest);
  state.events.push({ type: 'chestSpawned', id: chest.id, x: chest.x, y: chest.y });
}

/** She opens a chest by walking into it. It gives one item and is gone. */
export function openChests(state: GameState): void {
  const { player } = state;
  // A timer at zero at the limit is a timer that waits.
  const waiting =
    state.chestTimer === 0 && state.chests.length >= T.CHEST_LIMIT;
  const chests = state.chests;
  let kept = 0;
  for (let i = 0; i < chests.length; i++) {
    const c = chests[i]!;
    const reach = player.radius + c.radius;
    if ((c.x - player.x) ** 2 + (c.y - player.y) ** 2 > reach * reach) {
      chests[kept++] = c;
      continue;
    }
    giveItem(state, rollItem(state));
  }
  chests.length = kept;
  // A chest opened at the limit starts a new timer.
  if (waiting && state.chests.length < T.CHEST_LIMIT) {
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
