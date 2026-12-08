import * as T from './tuning';
import type { GameState, Input, Snowman } from './types';

/** Mulberry32: returns a value in [0, 1) and advances `state.rng`. */
function random(state: GameState): number {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createGame(seed: number): GameState {
  return {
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
    },
    enemies: [],
    snowballs: [],
    rng: seed | 0,
    fireTimer: 0,
    spawnBudget: 0,
    spawned: 0,
    enemySpeed: T.SNOWMAN_BASE_SPEED,
    nextId: 1,
  };
}

const VIEW_DIAGONAL = Math.hypot(T.VIEW_WIDTH, T.VIEW_HEIGHT);
const SPAWN_DISTANCE = VIEW_DIAGONAL / 2 + T.SPAWN_MARGIN;
const DESPAWN_DISTANCE_SQ = (VIEW_DIAGONAL * T.DESPAWN_DIAGONALS) ** 2;

/** Most live snowmen at this survival time. */
function enemyCap(time: number): number {
  return Math.min(
    T.MAX_ENEMIES,
    Math.floor(T.ENEMY_CAP_BASE + T.ENEMY_CAP_PER_SECOND * time),
  );
}

/** Puts a snowman on the spawn ring around the player at a random angle. */
function placeOnRing(state: GameState, e: Snowman): void {
  const angle = random(state) * Math.PI * 2;
  e.x = state.player.x + Math.cos(angle) * SPAWN_DISTANCE;
  e.y = state.player.y + Math.sin(angle) * SPAWN_DISTANCE;
  e.facingX = -Math.cos(angle);
  e.facingY = -Math.sin(angle);
}

function spawnEnemy(state: GameState): void {
  const angle = random(state) * Math.PI * 2;
  const dist = SPAWN_DISTANCE;
  const health = Math.floor(
    T.SNOWMAN_BASE_HEALTH +
      T.SNOWMAN_HEALTH_PER_SECOND * state.time +
      T.SNOWMAN_HEALTH_PER_SECOND_SQUARED * state.time * state.time,
  );
  state.spawned++;
  state.enemies.push({
    id: state.nextId++,
    x: state.player.x + Math.cos(angle) * dist,
    y: state.player.y + Math.sin(angle) * dist,
    radius: T.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: -Math.cos(angle),
    facingY: -Math.sin(angle),
  });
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

const GRID_BUCKETS = 1024;
const gridHead = new Int32Array(GRID_BUCKETS);
let gridNext = new Int32Array(256);

function bucket(cx: number, cy: number): number {
  return (
    (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & (GRID_BUCKETS - 1)
  );
}

/**
 * Pushes overlapping snowmen apart, and out of the player. A hashed grid
 * finds the close pairs once per step; the passes then only walk that list.
 */
function separate(state: GameState): void {
  const { player, enemies } = state;
  const cell = T.SNOWMAN_RADIUS * 2;
  const near = cell + T.SEPARATION_PAIR_MARGIN;
  if (gridNext.length < enemies.length) {
    gridNext = new Int32Array(enemies.length * 2);
  }
  gridHead.fill(-1);
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]!;
    const k = bucket(Math.floor(e.x / cell), Math.floor(e.y / cell));
    gridNext[i] = gridHead[k]!;
    gridHead[k] = i;
  }
  const pairs: number[] = [];
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i]!;
    const cx = Math.floor(a.x / cell);
    const cy = Math.floor(a.y / cell);
    for (let gx = cx - 1; gx <= cx + 1; gx++) {
      for (let gy = cy - 1; gy <= cy + 1; gy++) {
        for (let j = gridHead[bucket(gx, gy)]!; j >= 0; j = gridNext[j]!) {
          if (j <= i) continue;
          const b = enemies[j]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          if (dx * dx + dy * dy < near * near) pairs.push(i, j);
        }
      }
    }
  }

  const closeToPlayer = enemies.filter(
    (e) =>
      (e.x - player.x) ** 2 + (e.y - player.y) ** 2 <
      (player.radius + e.radius + T.SEPARATION_PAIR_MARGIN * 2) ** 2,
  );

  for (let pass = 0; pass < T.SEPARATION_PASSES; pass++) {
    let moved = false;
    for (let k = 0; k < pairs.length; k += 2) {
      const a = enemies[pairs[k]!]!;
      const b = enemies[pairs[k + 1]!]!;
      const min = a.radius + b.radius;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let d = Math.sqrt(dx * dx + dy * dy);
      if (d >= min - T.SEPARATION_TOLERANCE) continue;
      if (d < 1e-6) {
        dx = Math.cos(pairs[k]! * 2.4);
        dy = Math.sin(pairs[k]! * 2.4);
        d = 1;
      }
      moved = true;
      const push = ((min - d) / 2 / d) * T.SEPARATION_STIFFNESS;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }
    for (const e of closeToPlayer) {
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const reach = player.radius + e.radius;
      if (d < reach - T.SEPARATION_TOLERANCE && d > 1e-6) {
        e.x = player.x + (dx / d) * reach;
        e.y = player.y + (dy / d) * reach;
        moved = true;
      }
    }
    if (!moved) break;
  }
}

/** Advances the run by `dt` seconds. Mutates `state`. */
export function step(state: GameState, input: Input, dt: number): void {
  if (state.phase !== 'playing' || !(dt > 0)) return;
  dt = Math.min(dt, T.MAX_STEP);
  const { player } = state;
  state.time += dt;

  // Player movement.
  let mx = Number.isFinite(input.moveX) ? input.moveX : 0;
  let my = Number.isFinite(input.moveY) ? input.moveY : 0;
  const len = Math.hypot(mx, my);
  if (len > 1) {
    mx /= len;
    my /= len;
  }
  player.x += mx * T.PLAYER_SPEED * dt;
  player.y += my * T.PLAYER_SPEED * dt;
  if (len > 1e-6) {
    player.facingX = mx / Math.min(len, 1);
    player.facingY = my / Math.min(len, 1);
    const f = Math.hypot(player.facingX, player.facingY);
    player.facingX /= f;
    player.facingY /= f;
  }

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

  // Enemies walk toward the player.
  const speed = Math.min(
    T.SNOWMAN_MAX_SPEED,
    T.SNOWMAN_BASE_SPEED + T.SNOWMAN_SPEED_PER_SECOND * state.time,
  );
  state.enemySpeed = speed;
  for (const e of state.enemies) {
    const fx = e.x - player.x;
    const fy = e.y - player.y;
    if (fx * fx + fy * fy > DESPAWN_DISTANCE_SQ) placeOnRing(state, e);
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

  let touching = 0;
  for (const e of state.enemies) {
    const reach = player.radius + e.radius;
    const ex = player.x - e.x;
    const ey = player.y - e.y;
    if (ex * ex + ey * ey <= (reach + 0.001) ** 2) touching++;
  }

  // Contact damage.
  if (touching > 0) {
    player.health -= touching * T.SNOWMAN_CONTACT_DPS * dt;
    player.hurtTimer = 0.15;
  } else if (player.hurtTimer > 0) {
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  }

  // Firing.
  state.fireTimer = Math.max(0, state.fireTimer - dt);
  if (state.fireTimer <= 0) {
    const target = nearestEnemyInRange(state);
    if (target) {
      const dx = target.x - player.x;
      const dy = target.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      state.snowballs.push({
        id: state.nextId++,
        x: player.x,
        y: player.y,
        radius: T.SNOWBALL_RADIUS,
        vx: (dx / d) * T.SNOWBALL_SPEED,
        vy: (dy / d) * T.SNOWBALL_SPEED,
        damage: T.SNOWBALL_DAMAGE,
        life: T.SNOWBALL_LIFETIME,
      });
      state.fireTimer = T.FIRE_INTERVAL;
    }
  }

  // Snowballs fly and hit.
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
        if (e.health > 0 && dx * dx + dy * dy <= r * r) {
          e.health -= b.damage;
          hit = true;
          break;
        }
      }
    }
    if (b.life > 0 && !hit) balls[keep++] = b;
  }
  balls.length = keep;

  // Remove defeated enemies.
  let alive = 0;
  for (const e of state.enemies) {
    if (e.health > 0) state.enemies[alive++] = e;
    else state.defeated++;
  }
  state.enemies.length = alive;

  if (player.health <= 0) {
    player.health = 0;
    state.phase = 'over';
  }
}
