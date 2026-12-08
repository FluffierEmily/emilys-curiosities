import { random, randomBetween } from './random';
import { lapScale } from './stages';
import { breakBranchesIn } from './terrain';
import * as T from './tuning';
import type { GameState, Snowman, Zone } from './types';

/**
 * Damage to her from an attack. The dash and the protection stop it, and the
 * curl cuts it. Returns true if it landed.
 */
export function hurtPlayer(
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
  player.hurtTimer = 0.15;
  return true;
}

/** Share of her walking speed: slowed inside a puddle. */
export function walkingShare(state: GameState): number {
  const { player } = state;
  const slowed = state.zones.some(
    (z) =>
      z.kind === 'puddle' &&
      (z.x - player.x) ** 2 + (z.y - player.y) ** 2 <= z.radius ** 2,
  );
  return slowed ? T.PUDDLE_SLOW : 1;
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

/** A random gust of hail within reach of her: a shadow now, a gust after it. */
function dropHail(state: GameState): void {
  const angle = random(state) * Math.PI * 2;
  const distance = Math.sqrt(random(state)) * T.HAIL_RANGE;
  addZone(
    state,
    'hail',
    state.player.x + Math.cos(angle) * distance,
    state.player.y + Math.sin(angle) * distance,
    randomBetween(state, T.HAIL_RADIUS_MIN, T.HAIL_RADIUS_MAX),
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

/** A car on a line through the place where she stands, at a random angle. */
function warnCar(state: GameState): void {
  const { player } = state;
  const angle = random(state) * Math.PI * 2;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const fromX = player.x - dx * T.CAR_HALF_LENGTH;
  const fromY = player.y - dy * T.CAR_HALF_LENGTH;
  const car = {
    id: state.nextId++,
    x: fromX,
    y: fromY,
    radius: T.CAR_RADIUS,
    warn: T.CAR_WARN,
    fromX,
    fromY,
    toX: player.x + dx * T.CAR_HALF_LENGTH,
    toY: player.y + dy * T.CAR_HALF_LENGTH,
    vx: dx * T.CAR_SPEED,
    vy: dy * T.CAR_SPEED,
    hitIds: [] as number[],
  };
  state.cars.push(car);
  state.events.push({ type: 'carWarned', id: car.id });
}

/** Hurts an enemy with an attack. A fall to zero is counted by `step`. */
function hurtEnemy(e: Snowman, amount: number): void {
  e.health -= amount;
  e.hitTimer = T.HIT_FLASH;
}

/** Runs the timers of the biome, the zones on the ground, and the cars. */
export function updateAttacks(
  state: GameState,
  dt: number,
  safeShare: number,
): void {
  // Damage over time counts for the part of the step after her safe time; a hit counts
  // as dodged when most of the step is safe.
  const dashing = safeShare >= 0.5;
  const timers = state.attackTimers;
  const { player } = state;
  const lap = lapScale(state);
  const draw = (min: number, max: number) => randomBetween(state, min, max);
  if (state.biome === 'lake') {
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
    timers.car -= dt;
    if (timers.car <= 0) {
      warnCar(state);
      timers.car = draw(T.CAR_INTERVAL_MIN, T.CAR_INTERVAL_MAX);
    }
  }

  // Hail comes in the forest and the lake. It stops for good when the portal opens.
  const hailBiome = state.biome === 'forest' || state.biome === 'lake';
  const hunting = state.stageTime >= T.HAIL_HUNT_START;
  if (state.portal) {
    state.zones = state.zones.filter((z) => z.kind !== 'hail');
  }

  // Zones: a clock bursts once, a cloud drains, a nail hurts once.
  // Clouds that overlap drain once, not once each.
  let inCloud = false;
  let hailOnHer = 0;
  state.zones = state.zones.filter((z) => {
    if (z.kind === 'hail') {
      let left = dt;
      if (z.warn > 0) {
        const used = Math.min(z.warn, left);
        z.warn -= used;
        left -= used;
        if (z.warn > 0) return true;
        breakBranchesIn(state, z.x, z.y, z.radius);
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
      return z.life > 0;
    }
    if (z.kind === 'clock') {
      z.warn -= dt;
      if (z.warn > 0) return true;
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, player.radius)) {
        hurtPlayer(state, T.CLOCK_DAMAGE * lap, dashing);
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
      return false;
    }
    z.life -= dt;
    if (z.life <= 0) return false;
    if (z.kind === 'cloud') {
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, 0)) {
        inCloud = true;
      }
    } else if (z.kind === 'nail') {
      if (overlaps(z.x, z.y, z.radius, player.x, player.y, player.radius)) {
        return !hurtPlayer(state, T.NAIL_DAMAGE * lap, dashing);
      }
    }
    return true;
  });
  const unsafe = 1 - safeShare;
  if (inCloud) hurtPlayer(state, T.CLOUD_DPS * lap * dt * unsafe, safeShare >= 1);
  if (hailOnHer > 0) hurtPlayer(state, T.HAIL_DPS * hailOnHer * unsafe, safeShare >= 1);

  if (hailBiome && !state.portal) {
    if (!hunting) {
      timers.hail -= dt;
      if (timers.hail <= 0) {
        dropHail(state);
        timers.hail = hailInterval(state.stageTime);
      }
    } else if (!state.zones.some((z) => z.hunt)) {
      // The hunt: one shadow where she stands, and the next when its gust is gone.
      addZone(state, 'hail', player.x, player.y, T.HAIL_HUNT_RADIUS, T.HAIL_WARN,
        randomBetween(state, T.HAIL_LIFE_MIN, T.HAIL_LIFE_MAX), true);
    }
  }

  // Cars wait on their line, then drive across it once.
  state.cars = state.cars.filter((car) => {
    if (car.warn > 0) {
      car.warn -= dt;
      return true;
    }
    car.x += car.vx * dt;
    car.y += car.vy * dt;
    const hit = (car.hitIds ??= []);
    if (
      !hit.includes(0) &&
      overlaps(car.x, car.y, car.radius, player.x, player.y, player.radius)
    ) {
      hit.push(0);
      hurtPlayer(state, T.CAR_DAMAGE * lap, dashing);
    }
    for (const e of state.enemies) {
      if (
        !hit.includes(e.id) &&
        overlaps(car.x, car.y, car.radius, e.x, e.y, e.radius)
      ) {
        hit.push(e.id);
        hurtEnemy(e, T.CAR_DAMAGE);
      }
    }
    return Math.hypot(car.x - car.fromX, car.y - car.fromY) < 2 * T.CAR_HALF_LENGTH;
  });
}

/** A form that touches her does its damage and is gone, not defeated. */
export function formContacts(state: GameState, dashing: boolean): void {
  const { player } = state;
  const lap = lapScale(state);
  state.enemies = state.enemies.filter((e) => {
    if (e.kind !== 'form') return true;
    if (!overlaps(e.x, e.y, e.radius, player.x, player.y, player.radius + 0.001)) {
      return true;
    }
    hurtPlayer(state, T.FORM_DAMAGE * lap, dashing);
    return false;
  });
}
