import { hurtPlayer } from './attacks';
import { random } from './random';
import { lapScale, powerDamage } from './stages';
import { breakObstaclesIn, freeSpot, landsFree, solidAt, walkBody, walkEnemy } from './terrain';
import * as T from './tuning';
import { HUNTERS, MAP_HUNTERS, hunterMark, isHunter } from './hunter-kinds';
import { enter, lunge, stepMapHunter, stride, withHerSpeed } from './map-hunters';
import type { EnemyKind, GameState, HunterKind, HunterPhase, Snowman } from './types';

// The hunters: enemies that keep up with her. Each has its own mark on the countdown.

/** A new hunter walks. Krampus waits for his first throw. */
export function newHunt(kind?: EnemyKind, elite?: boolean): HunterPhase {
  const wait = kind === 'krampus' ? T.KRAMPUS_CHAIN_FIRST : 0;
  return { state: 'stalk', time: 0, dirX: 0, dirY: 0, aimed: false, hit: false, reach: 0, lift: 0, sprint: false, pace: elite ? T.ELITE_SHARE : 1, nearest: Infinity, lost: 0, wait, count: 0, marks: [], bolts: [], seen: false, herX: 0, herY: 0, velX: 0, velY: 0 };
}

/** Announces a hunter: an arrow shows its place on the ring until it arrives. */
export function announceHunter(state: GameState, kind: HunterKind): void {
  state.hunterComing = { kind, time: T.HUNTER_WARN, angle: random(state) * Math.PI * 2 };
  state.events.push({ type: 'hunterComing', kind });
}

/** The point on the spawn ring at which the announced hunter arrives, as she stands now. */
export function hunterSpot(state: GameState): { x: number; y: number } | null {
  const coming = state.hunterComing;
  if (!coming) return null;
  return {
    x: state.player.x + Math.cos(coming.angle) * T.SPAWN_RADIUS,
    y: state.player.y + Math.sin(coming.angle) * T.SPAWN_RADIUS,
  };
}

/** Announces the hunter of the map at each mark of the countdown, and brings in the one that was announced. */
export function updateHunters(state: GameState, dt: number, healthOf: (kind: EnemyKind) => number): void {
  // The heavy hunters leave when the portal opens. One of a shrine stays: her present depends on it.
  if (state.portal) {
    state.hunterComing = null;
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i]!;
      if (!isHunter(e.kind) || hunterMark(e.kind) !== 2 || e.elite) continue;
      state.enemies.splice(i, 1);
      state.events.push({ type: 'hunterLeft', x: e.x, y: e.y });
    }
    return;
  }
  // Hunters that still live don't hold back the next one. A mark waits only while another hunter is announced.
  if (!state.hunterComing && !state.boss && state.hunterMarks < T.HUNTER_TIMES.length && state.stageTime >= T.HUNTER_TIMES[state.hunterMarks]!) {
    announceHunter(state, MAP_HUNTERS[state.biome][state.hunterMarks++]!);
  }
  const coming = state.hunterComing;
  if (!coming) return;
  coming.time -= dt;
  if (coming.time > 1e-9) return;
  const at = hunterSpot(state)!;
  const spot = freeSpot(state, at.x, at.y, T.SNOWMAN_RADIUS);
  const elite = coming.elite;
  const health = healthOf(coming.kind) * (elite ? T.ELITE_SHARE : 1);
  state.hunterComing = null;
  state.enemies.push({
    id: state.nextId++,
    kind: coming.kind,
    x: spot.x,
    y: spot.y,
    radius: T.HUNTER_RADIUS[coming.kind] * (elite ? T.ELITE_SIZE : 1),
    health,
    maxHealth: health,
    facingX: -Math.cos(coming.angle),
    facingY: -Math.sin(coming.angle),
    hitTimer: 0,
    throwTimer: 0,
    hunt: newHunt(coming.kind, elite),
    ...(elite && { elite }),
  });
  if (elite) return;
  // Now and then one of those that come on every map follows it. Krampus does not come in the first stage of a run.
  const mark = MAP_HUNTERS[state.biome].findIndex((kind) => kind === coming.kind);
  if (mark < 0 || (mark === 2 && state.stage === 0)) return;
  if (random(state) < T.HUNTER_EXTRA_CHANCE) announceHunter(state, HUNTERS[mark]!);
}

/** Share of her walking speed that the lights of a tinsel snake round her leave. */
export function wrapShare(state: GameState): number {
  return state.enemies.some((e) => e.kind === 'tinselSnake' && e.hunt?.state === 'wrap') ? T.SNAKE_SLOW : 1;
}

/** Counts the time in which a hunter comes no closer. Returns true when water or a wall holds it back for too long. */
function isLost(h: HunterPhase, d: number, dt: number): boolean {
  if (h.state !== 'stalk' || d <= T.HUNTER_LOST_DISTANCE || d < h.nearest - 5) {
    h.nearest = d;
    h.lost = 0;
    return false;
  }
  h.lost += dt;
  return h.lost >= T.HUNTER_LOST_TIME;
}

/**
 * One step of a hunter at distance `d` from her. Its facing already points at her. Returns true
 * when it can't get to her, and has to start again on the spawn ring.
 */
export function stepHunter(state: GameState, e: Snowman, d: number, dt: number, dodging: boolean): boolean {
  const h = e.hunt;
  if (!h) return false;
  if (isLost(h, d, dt)) return true;
  if (d > T.HUNTER_SPRINT_DISTANCE) h.sprint = true;
  else if (h.state !== 'stalk' || d <= T.HUNTER_SPRINT_END[e.kind as HunterKind]) h.sprint = false;
  h.time += dt;
  if (e.elite) {
    // It rests and waits half as long. Its warnings take as long as ever, so that she can still dodge.
    const more = (T.ELITE_SHARE - 1) * dt;
    if (h.state === 'rest') h.time += more;
    h.wait = Math.max(0, h.wait - more);
  }
  if (e.kind === 'tinselSnake') stepSnake(state, e, h, d, dt, dodging);
  else if (e.kind === 'yuleCat') stepCat(state, e, h, d, dt, dodging);
  else if (e.kind === 'krampus') stepKrampus(state, e, h, d, dt, dodging);
  else stepMapHunter(state, e, h, d, dt, dodging);
  return false;
}

/** It winds toward her and wraps round her when it touches her. A dash or a slide breaks the wrap. */
function stepSnake(state: GameState, e: Snowman, h: HunterPhase, d: number, dt: number, dodging: boolean): void {
  const { player } = state;
  if (h.state === 'wrap') {
    if (dodging || h.time >= T.SNAKE_WRAP_TIME) {
      enter(h, 'rest');
      return;
    }
    // A little below her centre, so that her throw at it has a direction.
    e.x = player.x;
    e.y = player.y + 2;
    return;
  }
  if (h.state === 'rest') {
    if (h.time >= T.SNAKE_REST_TIME) enter(h, 'stalk');
    return;
  }
  const reach = player.radius + e.radius;
  if (d > reach) {
    // The curve fades near her, so that it meets her.
    const swing = T.SNAKE_SWING * Math.min(1, (d - reach) / 40) * Math.sin(h.time * T.SNAKE_SWING_RATE);
    const cos = Math.cos(swing);
    const sin = Math.sin(swing);
    // The swing comes on top of its way toward her, so that it does not slow it.
    const move = Math.min(stride(state, h, T.SNAKE_SPEED, dt), d - reach) / cos;
    walkEnemy(state, e, (e.facingX * cos - e.facingY * sin) * move, (e.facingX * sin + e.facingY * cos) * move, dt);
  }
  // After its move, or she would always be one step ahead.
  if (Math.hypot(player.x - e.x, player.y - e.y) > reach + 0.5) return;
  if (hurtPlayer(state, T.SNAKE_DAMAGE * lapScale(state) * powerDamage(state), dodging, e)) {
    // Dazed by her curl, it does not wrap.
    if (e.stun) return;
    enter(h, 'wrap');
    state.events.push({ type: 'wrapped' });
  }
}

/** It stalks her over everything in the way, crouches, and pounces. Curled up, she passes for a cat. */
function stepCat(state: GameState, e: Snowman, h: HunterPhase, d: number, dt: number, dodging: boolean): void {
  const { player } = state;
  const free = landsFree(state, e.x, e.y, e.radius);
  // It rises before it is over a wall or a tree, and comes down after it.
  const ahead = free && landsFree(state, e.x + e.facingX * 10, e.y + e.facingY * 10, e.radius);
  const up = h.state === 'pounce' || !free || (h.state === 'stalk' && !ahead);
  h.lift = up ? Math.min(1, h.lift + dt / T.CAT_LIFT_TIME) : Math.max(0, h.lift - dt / T.CAT_LIFT_TIME);
  const reach = player.radius + e.radius;
  if (h.state === 'stalk') {
    if (d > T.CAT_STAND_DISTANCE || h.sprint || (!free && d > reach + 1)) {
      const move = Math.min(stride(state, h, T.CAT_SPEED, dt), d - reach);
      e.x += e.facingX * move;
      e.y += e.facingY * move;
      return;
    }
    enter(h, 'ready');
    h.aimed = false;
    h.hit = false;
    state.events.push({ type: 'leapReady' });
    return;
  }
  if (h.state === 'ready') {
    if (!h.aimed && h.time >= T.CAT_READY_TIME - T.CAT_AIM_LEAD) {
      h.aimed = true;
      h.dirX = e.facingX;
      h.dirY = e.facingY;
    }
    if (h.aimed) {
      e.facingX = h.dirX;
      e.facingY = h.dirY;
    }
    if (h.time >= T.CAT_READY_TIME) {
      enter(h, 'pounce');
      state.events.push({ type: 'leaped' });
    }
    return;
  }
  if (h.state === 'pounce') {
    if (lunge(state, e, h, T.CAT_POUNCE_DISTANCE, T.CAT_POUNCE_TIME, dt)) {
      if (player.curled) {
        enter(h, 'sniff');
        state.events.push({ type: 'catFooled' });
        return;
      }
      // A pounce that meets her while she is safe is dodged.
      hurtPlayer(state, T.CAT_DAMAGE * lapScale(state) * powerDamage(state), dodging, e);
    }
    if (h.time >= T.CAT_POUNCE_TIME) enter(h, 'rest');
    return;
  }
  if (h.state === 'sniff') {
    if (h.time < T.CAT_SNIFF_TIME) return;
    enter(h, 'wander');
    h.dirX = -e.facingX;
    h.dirY = -e.facingY;
    return;
  }
  if (h.state === 'wander') {
    e.facingX = h.dirX;
    e.facingY = h.dirY;
    const move = T.CAT_WANDER_SPEED * dt;
    e.x += h.dirX * move;
    e.y += h.dirY * move;
    if (h.time >= T.CAT_WANDER_TIME) enter(h, 'stalk');
    return;
  }
  if (h.time >= T.CAT_REST_TIME) enter(h, 'stalk');
}

/** He walks through trees and branches, and throws a chain that pulls her to him. */
function stepKrampus(state: GameState, e: Snowman, h: HunterPhase, d: number, dt: number, dodging: boolean): void {
  const { player } = state;
  const touch = player.radius + e.radius;
  if (h.state === 'stalk') {
    h.wait = Math.max(0, h.wait - dt);
    if (h.wait <= 0 && !h.sprint && d <= T.KRAMPUS_CHAIN_RANGE && d > touch + 4) {
      enter(h, 'ready');
      h.dirX = e.facingX;
      h.dirY = e.facingY;
      h.reach = 0;
      state.events.push({ type: 'chainReady' });
      return;
    }
    if (d <= touch) return;
    const move = Math.min(stride(state, h, T.KRAMPUS_SPEED, dt), d - touch);
    const dx = e.facingX * move;
    const dy = e.facingY * move;
    breakObstaclesIn(state, e.x + dx, e.y + dy, e.radius + 1, true);
    walkEnemy(state, e, dx, dy, dt);
    return;
  }
  e.facingX = h.dirX;
  e.facingY = h.dirY;
  if (h.state === 'ready') {
    if (h.time < T.KRAMPUS_READY_TIME) return;
    enter(h, 'chain');
    state.events.push({ type: 'chainThrown' });
    return;
  }
  if (h.state === 'chain') {
    const length = withHerSpeed(state, T.KRAMPUS_CHAIN_LENGTH);
    const end = Math.min(length, h.reach + withHerSpeed(state, T.KRAMPUS_CHAIN_SPEED) * dt);
    while (h.reach < end) {
      h.reach = Math.min(end, h.reach + 3);
      const x = e.x + h.dirX * h.reach;
      const y = e.y + h.dirY * h.reach;
      if (solidAt(state, x, y, T.KRAMPUS_CHAIN_RADIUS)) return endChain(h);
      if ((x - player.x) ** 2 + (y - player.y) ** 2 > (player.radius + T.KRAMPUS_CHAIN_RADIUS) ** 2) continue;
      if (!hurtPlayer(state, T.KRAMPUS_CHAIN_DAMAGE * lapScale(state) * powerDamage(state), dodging, e)) return endChain(h);
      // Dazed by her curl, he lets go of the chain.
      if (e.stun) return;
      enter(h, 'pull');
      return;
    }
    if (h.reach >= length) endChain(h);
    return;
  }
  if (h.state === 'pull') {
    if (dodging || state.protectionTimer > 0 || d <= touch + 1 || h.time >= T.KRAMPUS_PULL_TIME) return endChain(h);
    const move = Math.min(T.KRAMPUS_PULL_SPEED * dt, d - touch);
    // On the ice the pull takes the place of her own speed.
    player.vx = 0;
    player.vy = 0;
    const x = player.x;
    const y = player.y;
    walkBody(state, player, ((e.x - x) / d) * move, ((e.y - y) / d) * move);
    h.dirX = (player.x - e.x) / (Math.hypot(player.x - e.x, player.y - e.y) || 1);
    h.dirY = (player.y - e.y) / (Math.hypot(player.x - e.x, player.y - e.y) || 1);
    h.reach = Math.hypot(player.x - e.x, player.y - e.y);
    return;
  }
  if (h.time >= T.KRAMPUS_REST_TIME) enter(h, 'stalk');
}

function endChain(h: HunterPhase): void {
  enter(h, 'rest');
  h.reach = 0;
  h.wait = T.KRAMPUS_CHAIN_INTERVAL;
}
