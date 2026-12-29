import { wrapShare } from './hunters';
import { random, randomBetween } from './random';
import { lapScale, powerDamage } from './stages';
import { breakObstaclesIn } from './terrain';
import { stunEnemy } from './stun';
import * as T from './tuning';
import type { GameState, Input, Snowman, Zone } from './types';

/**
 * Damage to her from a hit of an enemy: her armor takes its part off first, down to 0, and the
 * rest is as for a hazard. A hit that the armor stops whole still landed. One that lands while
 * she is curled up dazes the enemy `by` which it came.
 */
export function hurtPlayer(state: GameState, amount: number, dashing: boolean, by?: Snowman): boolean {
  if (by?.elite) amount *= T.ELITE_SHARE;
  const landed = hurtByHazard(state, Math.max(0, amount - state.stats.armor), dashing);
  if (landed && by && state.player.curled) stunEnemy(state, by);
  return landed;
}

/**
 * Damage to her from a hazard of the map, which goes past her armor. The dash and the
 * protection stop it, and the curl cuts it. Returns true if it landed.
 */
export function hurtByHazard(
  state: GameState,
  amount: number,
  dashing: boolean,
): boolean {
  const { player } = state;
  if (dashing || state.protectionTimer > 0) return false;
  const lost = Math.min(
    player.health,
    amount * (player.curled ? T.CURL_DAMAGE_TAKEN : 1),
  );
  player.health -= lost;
  state.damageTaken += lost;
  if (lost > 0) player.hurtTimer = 0.15;
  return true;
}

/** Share of her walking speed: slowed inside a puddle or by the lights of a tinsel snake, whichever is slower. */
export function walkingShare(state: GameState): number {
  const { player } = state;
  const slowed = state.zones.some(
    (z) =>
      z.kind === 'puddle' &&
      (z.x - player.x) ** 2 + (z.y - player.y) ** 2 <= z.radius ** 2,
  );
  return Math.min(slowed ? T.PUDDLE_SLOW : 1, wrapShare(state));
}

function addZone(
  state: GameState,
  kind: Zone['kind'],
  x: number,
  y: number,
  radius: number,
  warn: number,
  life: number,
  hunt = false,
): void {
  const zone: Zone = { id: state.nextId++, kind, x, y, radius, warn, life };
  if (hunt) zone.hunt = true;
  state.zones.push(zone);
}

/** Half a side of the view, or the fallback when the input names none. */
function viewHalf(half: number | undefined): number {
  return half !== undefined && Number.isFinite(half) && half > 0 ? half : T.HAIL_VIEW_HALF;
}

/** A random gust of hail with its whole circle inside the view round her: a shadow now, a gust after it. */
function dropHail(state: GameState, input: Input): void {
  const halfW = viewHalf(input.viewHalfW);
  const halfH = viewHalf(input.viewHalfH);
  const radius = Math.min(randomBetween(state, T.HAIL_RADIUS_MIN, T.HAIL_RADIUS_MAX), halfW, halfH);
  const reachX = halfW - radius;
  const reachY = halfH - radius;
  addZone(
    state,
    'hail',
    state.player.x + randomBetween(state, -reachX, reachX),
    state.player.y + randomBetween(state, -reachY, reachY),
    radius,
    T.HAIL_WARN,
    randomBetween(state, T.HAIL_LIFE_MIN, T.HAIL_LIFE_MAX),
  );
}

/** Seconds to the next random gust, in a straight line down with the stage time. */
function hailInterval(stageTime: number): number {
  const k = Math.min(1, stageTime / T.HAIL_INTERVAL_END_TIME);
  return T.HAIL_INTERVAL_START + (T.HAIL_INTERVAL_END - T.HAIL_INTERVAL_START) * k;
}

/** A corrosion cloud, where a battery hit her or ran out. */
export function spawnCloud(state: GameState, x: number, y: number): void {
  addZone(state, 'cloud', x, y, T.CLOUD_RADIUS, 0, T.CLOUD_LIFE);
}

function overlaps(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number,
): boolean {
  return (ax - bx) ** 2 + (ay - by) ** 2 <= (ar + br) ** 2;
}

function dropClock(state: GameState): void {
  const angle = random(state) * Math.PI * 2;
  const distance = random(state) * T.CLOCK_DROP_RANGE;
  addZone(
    state,
    'clock',
    state.player.x + Math.cos(angle) * distance,
    state.player.y + Math.sin(angle) * distance,
    T.CLOCK_RADIUS,
    T.CLOCK_WARN,
    0,
  );
}

/** Eight forms on one side of the spawn ring. */
function spawnForms(state: GameState): void {
  const { player } = state;
  const centre = random(state) * Math.PI * 2;
  // One snowball breaks a form in every lap: its health does not grow.
  const health = T.FORM_HEALTH;
  for (let i = 0; i < T.FORM_COUNT; i++) {
    const angle = centre + (i / (T.FORM_COUNT - 1) - 0.5) * T.FORM_ARC;
    const form: Snowman = {
      id: state.nextId++,
      kind: 'form',
      x: player.x + Math.cos(angle) * T.SPAWN_RADIUS,
      y: player.y + Math.sin(angle) * T.SPAWN_RADIUS,
      radius: T.FORM_RADIUS,
      health,
      maxHealth: health,
      facingX: -Math.cos(angle),
      facingY: -Math.sin(angle),
      hitTimer: 0,
      throwTimer: 0,
    };
    state.enemies.push(form);
  }
}

/** Six nails in a patch ahead of where she walks. */
function dropNails(state: GameState): void {
  const { player } = state;
  const ahead = randomBetween(state, T.NAIL_AHEAD_MIN, T.NAIL_AHEAD_MAX);
  const cx = player.x + player.facingX * ahead;
  const cy = player.y + player.facingY * ahead;
  for (let i = 0; i < T.NAIL_COUNT; i++) {
    const angle = random(state) * Math.PI * 2;
    const r = T.NAIL_PATCH_RADIUS * Math.sqrt(random(state));
    addZone(
      state,
      'nail',
      cx + Math.cos(angle) * r,
      cy + Math.sin(angle) * r,
      T.NAIL_RADIUS,
      0,
      T.NAIL_LIFE,
    );
  }
}

function dropPuddle(state: GameState): void {
  const angle = random(state) * Math.PI * 2;
  const distance = randomBetween(
    state,
    T.PUDDLE_DISTANCE_MIN,
    T.PUDDLE_DISTANCE_MAX,
  );
  addZone(
    state,
    'puddle',
    state.player.x + Math.cos(angle) * distance,
    state.player.y + Math.sin(angle) * distance,
    T.PUDDLE_RADIUS,
    0,
    T.PUDDLE_LIFE,
  );
}

/** Hurts an enemy with an attack. A fall to zero is counted by `step`. */
export function hurtEnemy(e: Snowman, amount: number): void {
  e.health -= amount;
  e.hitTimer = T.HIT_FLASH;
}

/** Runs the timers of the biome and the zones on the ground. */
export function updateAttacks(
  state: GameState,
  dt: number,
  safeShare: number,
  input: Input,
): void {
  // Damage over time counts for the part of the step after her safe time; a hit counts
  // as dodged when most of the step is safe.
  const dashing = safeShare >= 0.5;
  const timers = state.attackTimers;
  const { player } = state;
  const lap = lapScale(state);
  const draw = (min: number, max: number) => randomBetween(state, min, max);
  // The map holds its breath while a boss fights her.
  if (state.boss) {
    // No new attack.
  } else if (state.biome === 'lake') {
    timers.clock -= dt;
    if (timers.clock <= 0) {
      dropClock(state);
      timers.clock = draw(T.CLOCK_INTERVAL_MIN, T.CLOCK_INTERVAL_MAX);
    }
  } else if (state.biome === 'dresden') {
    timers.forms -= dt;
    if (timers.forms <= 0) {
      spawnForms(state);
      timers.forms = draw(T.FORMS_INTERVAL_MIN, T.FORMS_INTERVAL_MAX);
    }
  } else if (state.biome === 'suburb') {
    timers.nails -= dt;
    if (timers.nails <= 0) {
      dropNails(state);
      timers.nails = draw(T.NAILS_INTERVAL_MIN, T.NAILS_INTERVAL_MAX);
    }
    timers.puddle -= dt;
    if (timers.puddle <= 0) {
      dropPuddle(state);
      timers.puddle = draw(T.PUDDLE_INTERVAL_MIN, T.PUDDLE_INTERVAL_MAX);
    }
  }

  // Hail comes in the forest and the lake. It stops for good when the portal opens.
  const hailBiome = state.biome === 'forest' || state.biome === 'lake';
  const hunting = state.stageTime >= T.HAIL_HUNT_START;
  if (state.portal) {
    const zs = state.zones;
    let kz = 0;
    for (let i = 0; i < zs.length; i++) {
      if (zs[i]!.kind !== 'hail') zs[kz++] = zs[i]!;
    }
    zs.length = kz;
  }

  // Zones: a clock bursts once, a cloud drains, a nail hurts once.
  // Clouds that overlap drain once, not once each.
  let inCloud = false;
  let hailOnHer = 0;
  const zones = state.zones;
  let keptZones = 0;
  for (let zi = 0; zi < zones.length; zi++) {
    const z = zones[zi]!;
    let stays = true;
    zone: {
    if (z.kind === 'hail') {
      let left = dt;
      if (z.warn > 0) {
        const used = Math.min(z.warn, left);
        z.warn -= used;
        left -= used;
        if (z.warn > 0) break zone;
        state.events.push({ type: 'gustStarted' });
        breakObstaclesIn(state, z.x, z.y, z.radius);
      }
      const active = Math.min(left, z.life);
      z.life -= left;
      if (active > 0) {
        if (overlaps(z.x, z.y, z.radius, player.x, player.y, 0)) {
          // Gusts that overlap hurt her once: only the longest counts.
          hailOnHer = Math.max(hailOnHer, active);
        }
        for (const e of state.enemies) {
          if (overlaps(z.x, z.y, z.radius, e.x, e.y, 0)) {
            hurtEnemy(e, T.HAIL_DPS * active);
          }
        }
      }
      stays = z.life > 0;
      break zone;
    }
    if (z.kind === 'clock') {
      z.warn -= dt;
      if (z.warn > 0) break zone;
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, player.radius)) {
        hurtByHazard(state, T.CLOCK_DAMAGE * lap, dashing);
      }
      for (const e of state.enemies) {
        if (overlaps(z.x, z.y, z.radius, e.x, e.y, e.radius)) {
          hurtEnemy(e, T.CLOCK_DAMAGE);
        }
      }
      state.events.push({
        type: 'clockBurst',
        x: z.x,
        y: z.y,
        radius: z.radius,
      });
      stays = false;
      break zone;
    }
    z.life -= dt;
    if (z.life <= 0) {
      stays = false;
      break zone;
    }
    if (z.kind === 'cloud') {
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, 0)) {
        inCloud = true;
      }
    } else if (z.kind === 'nail') {
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, player.radius)) {
        stays = !hurtByHazard(state, T.NAIL_DAMAGE * lap, dashing);
      }
    }
    }
    if (stays) zones[keptZones++] = z;
  }
  zones.length = keptZones;
  const unsafe = 1 - safeShare;
  if (inCloud) hurtByHazard(state, T.CLOUD_DPS * lap * dt * unsafe, safeShare >= 1);
  if (hailOnHer > 0) hurtByHazard(state, T.HAIL_DPS * hailOnHer * unsafe, safeShare >= 1);

  if (hailBiome && !state.portal && !state.boss) {
    timers.hail -= dt;
    if (timers.hail <= 0) {
      dropHail(state, input);
      timers.hail = hailInterval(state.stageTime);
    }
    if (hunting && !state.zones.some((z) => z.hunt)) {
      // The hunt: one shadow where she stands, and the next when its gust is gone.
      addZone(state, 'hail', player.x, player.y, T.HAIL_HUNT_RADIUS, T.HAIL_WARN,
        randomBetween(state, T.HAIL_LIFE_MIN, T.HAIL_LIFE_MAX), true);
    }
  }
}

/** A form that touches her does its damage and is gone, not defeated. */
export function formContacts(state: GameState, dashing: boolean): void {
  const { player } = state;
  const lap = lapScale(state);
  const enemies = state.enemies;
  let kept = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    if (
      e.kind === 'form' &&
      overlaps(e.x, e.y, e.radius, player.x, player.y, player.radius + 0.001)
    ) {
      hurtPlayer(state, T.FORM_DAMAGE * lap * powerDamage(state), dashing);
      continue;
    }
    enemies[kept++] = e;
  }
  enemies.length = kept;
}
