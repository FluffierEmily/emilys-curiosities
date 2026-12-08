import {
  drawChestTimer,
  maybeDropTreat,
  openChests,
  spawnChests,
  updateTreats,
} from './chests';
import { baseStats, dropRickyBlue, emptyItems, heal, tryRevive } from './items';
import { random } from './random';
import { separate } from './separation';
import * as T from './tuning';
import type { GameState, Input, Snowman } from './types';

/** An input with no movement, no aim, no dash and no curl. */
export function idleInput(): Input {
  return {
    moveX: 0,
    moveY: 0,
    aimX: 0,
    aimY: 0,
    dash: false,
    curl: false,
  };
}

export function createGame(seed: number): GameState {
  const state: GameState = {
    phase: 'playing',
    time: 0,
    defeated: 0,
    player: {
      id: 0,
      x: 0,
      y: 0,
      radius: T.PLAYER_RADIUS,
      health: T.PLAYER_MAX_HEALTH,
      maxHealth: T.PLAYER_MAX_HEALTH,
      facingX: 0,
      facingY: 1,
      hurtTimer: 0,
      dashCharges: T.DASH_MAX_CHARGES,
      maxDashCharges: T.DASH_MAX_CHARGES,
      dashRecharge: 0,
      dashTimer: 0,
      curled: false,
      curlCharge: 0,
      burstTimer: 0,
      burstRadius: 0,
      throwX: 0,
      throwY: 1,
    },
    enemies: [],
    snowballs: [],
    rng: seed | 0,
    fireTimer: 0,
    spawnBudget: 0,
    spawned: 0,
    enemySpeed: T.SNOWMAN_BASE_SPEED,
    nextId: 1,
    chests: [],
    treats: [],
    items: emptyItems(),
    stats: baseStats(),
    events: [],
    damageTaken: 0,
    chestTimer: 0,
    nextRickyBlue: T.RICKY_BLUE_DAMAGE_STEP,
    protectionTimer: 0,
  };
  state.chestTimer = drawChestTimer(state);
  return state;
}

const DESPAWN_DISTANCE_SQ = T.DESPAWN_RADIUS ** 2;

/** Most live snowmen at this survival time. */
function enemyCap(time: number): number {
  return Math.min(
    T.MAX_ENEMIES,
    Math.floor(
      T.ENEMY_CAP_BASE +
        T.ENEMY_CAP_PER_SECOND * time +
        T.ENEMY_CAP_PER_SECOND_SQUARED * time * time,
    ),
  );
}

/**
 * Puts a snowman on the spawn ring around the player at a random angle. It
 * draws again, a few times, if the spot is already taken by another snowman.
 */
function placeOnRing(state: GameState, e: Snowman): void {
  const gap = (e.radius * 2) ** 2;
  let angle = 0;
  let x = 0;
  let y = 0;
  for (let tries = 0; tries < T.SPAWN_RING_TRIES; tries++) {
    angle = random(state) * Math.PI * 2;
    x = state.player.x + Math.cos(angle) * T.SPAWN_RADIUS;
    y = state.player.y + Math.sin(angle) * T.SPAWN_RADIUS;
    const taken = state.enemies.some(
      (o) => o !== e && (o.x - x) ** 2 + (o.y - y) ** 2 < gap,
    );
    if (!taken) break;
  }
  e.x = x;
  e.y = y;
  e.facingX = -Math.cos(angle);
  e.facingY = -Math.sin(angle);
}

/** Health of a snowman that appears at this survival time. */
function newSnowmanHealth(state: GameState): number {
  return Math.floor(
    T.SNOWMAN_BASE_HEALTH +
      T.SNOWMAN_HEALTH_PER_SECOND * state.time +
      T.SNOWMAN_HEALTH_PER_SECOND_SQUARED * state.time * state.time,
  );
}

function spawnEnemy(state: GameState): void {
  const health = newSnowmanHealth(state);
  state.spawned++;
  const e: Snowman = {
    id: state.nextId++,
    kind: 'snowman',
    x: 0,
    y: 0,
    radius: T.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
  };
  placeOnRing(state, e);
  state.enemies.push(e);
}

function nearestEnemyInRange(state: GameState): Snowman | null {
  const { player } = state;
  let best: Snowman | null = null;
  let bestSq = T.FIRE_RANGE * T.FIRE_RANGE;
  for (const e of state.enemies) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const sq = dx * dx + dy * dy;
    if (sq <= bestSq) {
      bestSq = sq;
      best = e;
    }
  }
  return best;
}

/** Ends the curl: pushes nearby snowmen away, by a reach and force that grow with the charge. */
function releaseCurl(state: GameState): void {
  const { player } = state;
  const c = player.curlCharge;
  const level = state.stats.blastLevel;
  // Ricky & Blue turn the push into a blast; each copy widens it, and the first adds force.
  const radius =
    (T.CURL_BURST_RADIUS_MIN +
      (T.CURL_BURST_RADIUS_MAX - T.CURL_BURST_RADIUS_MIN) * c) *
    (1 + T.BLAST_REACH_PER_COPY * level);
  const force =
    (T.CURL_BURST_FORCE_MIN +
      (T.CURL_BURST_FORCE_MAX - T.CURL_BURST_FORCE_MIN) * c) *
    (level > 0 ? 1 + T.BLAST_FORCE_BONUS : 1);
  for (const e of state.enemies) {
    const dx = e.x - player.x;
    const dy = e.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > radius) continue;
    // Push straight away from her; one with no direction goes to her right.
    const nx = d > 1e-6 ? dx / d : 1;
    const ny = d > 1e-6 ? dy / d : 0;
    e.x += nx * force;
    e.y += ny * force;
    if (level > 0) {
      // The square of the charge: a tap only pushes, and a longer hold pays more.
      e.health -= T.BLAST_DAMAGE * c * c * e.maxHealth;
      e.hitTimer = T.HIT_FLASH;
    }
  }
  if (level > 0) state.events.push({ type: 'blast', radius });
  player.burstRadius = radius;
  player.burstTimer = T.CURL_BURST_DURATION;
  player.curled = false;
  player.curlCharge = 0;
}

/** Advances the run by `dt` seconds. Mutates `state`. */
export function step(state: GameState, input: Input, dt: number): void {
  state.events.length = 0;
  if (state.phase !== 'playing' || !(dt > 0)) return;
  dt = Math.min(dt, T.MAX_STEP);
  const { player, stats } = state;
  state.time += dt;

  // Dash charges return over time.
  if (player.dashCharges < stats.dashCharges) {
    player.dashRecharge -= dt;
    if (player.dashRecharge <= 0) {
      player.dashCharges++;
      player.dashRecharge =
        player.dashCharges < stats.dashCharges ? T.DASH_RECHARGE : 0;
    }
  }

  // Curl: charge while held, push snowmen away on release.
  const wantCurl = input.curl === true && player.dashTimer <= 0;
  if (wantCurl) {
    player.curled = true;
    player.curlCharge = Math.min(
      1,
      player.curlCharge + dt / T.CURL_CHARGE_TIME,
    );
  } else if (player.curled) {
    releaseCurl(state);
  }
  if (player.burstTimer > 0) {
    player.burstTimer = Math.max(0, player.burstTimer - dt);
    if (player.burstTimer === 0) player.burstRadius = 0;
  }

  // Dash: spends a charge and moves her along her facing.
  if (
    input.dash === true &&
    !player.curled &&
    player.dashTimer <= 0 &&
    player.dashCharges > 0
  ) {
    if (player.dashCharges >= stats.dashCharges) {
      player.dashRecharge = T.DASH_RECHARGE;
    }
    player.dashCharges--;
    player.dashTimer = T.DASH_DURATION;
  }
  const dashing = player.dashTimer > 0;

  // Player movement.
  let mx = Number.isFinite(input.moveX) ? input.moveX : 0;
  let my = Number.isFinite(input.moveY) ? input.moveY : 0;
  const len = Math.hypot(mx, my);
  if (len > 1) {
    mx /= len;
    my /= len;
  }
  if (player.curled) {
    mx = 0;
    my = 0;
  }
  if (dashing) {
    const dashDt = Math.min(dt, player.dashTimer);
    const dashSpeed = T.DASH_DISTANCE / T.DASH_DURATION;
    player.x += player.facingX * dashSpeed * dashDt;
    player.y += player.facingY * dashSpeed * dashDt;
    player.dashTimer = Math.max(0, player.dashTimer - dt);
  } else {
    player.x += mx * stats.moveSpeed * dt;
    player.y += my * stats.moveSpeed * dt;
  }
  if (len > 1e-6 && !dashing && !player.curled) {
    player.facingX = mx / Math.min(len, 1);
    player.facingY = my / Math.min(len, 1);
    const f = Math.hypot(player.facingX, player.facingY);
    player.facingX /= f;
    player.facingY /= f;
  }

  // Chests appear, and she opens the ones that she touches.
  spawnChests(state, dt);
  openChests(state);
  if (stats.regen > 0) heal(state, stats.regen * dt, false);

  // Spawning.
  const rate =
    T.SPAWN_RATE_BASE +
    T.SPAWN_RATE_PER_SECOND * state.time +
    T.SPAWN_RATE_PER_SECOND_SQUARED * state.time * state.time;
  state.spawnBudget += rate * dt;
  while (state.spawnBudget >= 1) {
    state.spawnBudget -= 1;
    if (state.enemies.length < enemyCap(state.time)) spawnEnemy(state);
  }

  for (const e of state.enemies) {
    if (e.hitTimer > 0) e.hitTimer = Math.max(0, e.hitTimer - dt);
  }

  // Snowballs fly and hit.
  let knocked = false;
  const balls = state.snowballs;
  let keep = 0;
  for (const b of balls) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    let hit = false;
    if (b.life > 0) {
      for (const e of state.enemies) {
        const r = b.radius + e.radius;
        const dx = e.x - b.x;
        const dy = e.y - b.y;
        if (
          e.health > 0 &&
          dx * dx + dy * dy <= r * r &&
          !b.hitIds.includes(e.id)
        ) {
          e.health -= b.damage;
          e.hitTimer = T.HIT_FLASH;
          b.hitIds.push(e.id);
          // Weights push a target that is still standing along the flight of the ball.
          if (stats.knockback > 0 && e.health > 0) {
            const speed = Math.hypot(b.vx, b.vy) || 1;
            e.x += (b.vx / speed) * stats.knockback;
            e.y += (b.vy / speed) * stats.knockback;
            knocked = true;
          }
          if (b.pierce > 0) {
            b.pierce--;
          } else {
            hit = true;
            break;
          }
        }
      }
    }
    if (b.life > 0 && !hit) balls[keep++] = b;
  }
  balls.length = keep;

  // Remove defeated enemies.
  let alive = 0;
  for (const e of state.enemies) {
    if (e.health > 0) {
      state.enemies[alive++] = e;
    } else {
      state.defeated++;
      maybeDropTreat(state, e.x, e.y);
    }
  }
  state.enemies.length = alive;
  updateTreats(state, dt);

  // Enemies walk toward the player.
  const speed = Math.min(
    T.SNOWMAN_MAX_SPEED,
    T.SNOWMAN_BASE_SPEED + T.SNOWMAN_SPEED_PER_SECOND * state.time,
  );
  state.enemySpeed = speed;
  for (const e of state.enemies) {
    const fx = e.x - player.x;
    const fy = e.y - player.y;
    if (fx * fx + fy * fy > DESPAWN_DISTANCE_SQ) {
      // A snowman that returns to the ring is a new one: it gets today's health.
      e.health = e.maxHealth = newSnowmanHealth(state);
      placeOnRing(state, e);
    }
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1e-6) {
      e.facingX = dx / d;
      e.facingY = dy / d;
    }
    const reach = player.radius + e.radius;
    if (d > reach) {
      const move = Math.min(speed * dt, d - reach);
      e.x += e.facingX * move;
      e.y += e.facingY * move;
    }
  }
  separate(state);
  // A push can land a snowman deep in a crowd, which one search may not clear.
  if (knocked) separate(state);

  let touching = 0;
  for (const e of state.enemies) {
    const reach = player.radius + e.radius;
    const ex = player.x - e.x;
    const ey = player.y - e.y;
    if (ex * ex + ey * ey <= (reach + 0.001) ** 2) touching++;
  }

  // Contact damage. The dash dodges it and the curl cuts it.
  state.protectionTimer = Math.max(0, state.protectionTimer - dt);
  if (touching > 0 && !dashing && state.protectionTimer <= 0) {
    const taken = player.curled ? T.CURL_DAMAGE_TAKEN : 1;
    const lost = Math.min(
      player.health,
      touching * T.SNOWMAN_CONTACT_DPS * taken * dt,
    );
    player.health -= lost;
    state.damageTaken += lost;
    player.hurtTimer = 0.15;
  } else if (player.hurtTimer > 0) {
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  }

  // Firing.
  state.fireTimer = Math.max(0, state.fireTimer - dt);
  if (state.fireTimer <= 0 && !player.curled) {
    // An aim past the dead zone throws that way; otherwise at the nearest snowman.
    const ax = Number.isFinite(input.aimX) ? input.aimX : 0;
    const ay = Number.isFinite(input.aimY) ? input.aimY : 0;
    const aimLen = Math.hypot(ax, ay);
    const aimed = aimLen > T.AIM_DEADZONE;
    const target = aimed ? null : nearestEnemyInRange(state);
    if (aimed || target) {
      const dx = aimed ? ax : target!.x - player.x;
      const dy = aimed ? ay : target!.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      player.throwX = dx / d;
      player.throwY = dy / d;
      state.snowballs.push({
        id: state.nextId++,
        x: player.x,
        y: player.y,
        radius: T.SNOWBALL_RADIUS,
        vx: (dx / d) * T.SNOWBALL_SPEED,
        vy: (dy / d) * T.SNOWBALL_SPEED,
        damage: stats.damage,
        pierce: stats.pierce,
        hitIds: [],
        life: T.SNOWBALL_LIFETIME,
      });
      state.fireTimer = stats.fireInterval;
    }
  }


  if (player.health <= 0) {
    if (tryRevive(state)) {
      separate(state);
    } else {
      player.health = 0;
      state.phase = 'over';
    }
  }
  // A step that ends the run gives no drop.
  if (state.phase === 'playing') dropRickyBlue(state);
}
