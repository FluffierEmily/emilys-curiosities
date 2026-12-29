import { hurtPlayer } from './attacks';
import { random } from './random';
import { lapScale, powerDamage } from './stages';
import { solidAt } from './terrain';
import * as T from './tuning';
import type { BossPhase, Bullet, BulletKind, GameState, Hazard, HazardLook, Snowman } from './types';

// The tools of a boss fight: what a boss throws, what it marks on the ground, and how both move.

/** One step of a boss. */
export interface Turn {
  state: GameState;
  e: Snowman;
  b: BossPhase;
  /** Its distance from her at the start of the step. */
  d: number;
  dt: number;
}

/** True in the one step in which its attack passes the time `t`. */
export function cue(c: Turn, t: number): boolean {
  return c.b.before < t && c.b.time >= t;
}

/** Runs `act` for each of `count` beats, `gap` seconds apart, that this step passes. */
export function beats(c: Turn, from: number, gap: number, count: number, act: (i: number) => void): void {
  for (let i = 0; i < count; i++) if (cue(c, from + i * gap)) act(i);
}

export function angleToHer(c: Turn, x = c.e.x, y = c.e.y): number {
  return Math.atan2(c.state.player.y - y, c.state.player.x - x);
}

/** A number from -1 to 1. */
export function swing(state: GameState): number {
  return random(state) * 2 - 1;
}

export function shoot(state: GameState, kind: BulletKind, x: number, y: number, angle: number, speed: number, more: Partial<Bullet> = {}): void {
  if (state.bullets.length >= T.BULLET_LIMIT) return;
  state.bullets.push({
    id: state.nextId++, kind, x, y, radius: T.BULLET_RADIUS, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    speedUp: 0, turn: 0, homing: 0, life: T.BULLET_LIFE, age: 0, wait: 0, aimSpeed: 0, stopAt: 0, damage: T.BULLET_DAMAGE, ...more,
  });
}

/** `count` bullets in a full circle. `skip` leaves a gap of so many bullets, for her to slip through. */
export function ring(state: GameState, kind: BulletKind, x: number, y: number, count: number, speed: number, offset = 0, skip = 0, more: Partial<Bullet> = {}): void {
  for (let i = skip; i < count; i++) shoot(state, kind, x, y, offset + (i / count) * Math.PI * 2, speed, more);
}

/** `count` bullets side by side round a direction, over `spread` radians. */
export function fan(state: GameState, kind: BulletKind, x: number, y: number, angle: number, count: number, spread: number, speed: number, more: Partial<Bullet> = {}): void {
  for (let i = 0; i < count; i++) shoot(state, kind, x, y, angle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * spread), speed, more);
}

function mark(state: GameState, look: HazardLook, hazard: Pick<Hazard, 'kind' | 'x' | 'y' | 'radius' | 'warn' | 'life'> & Partial<Hazard>): Hazard {
  const h: Hazard = { id: state.nextId++, look, full: hazard.warn, angle: 0, length: 0, spin: 0, grow: 0, damage: T.BOSS_HEAVY_DAMAGE, struck: false, hit: false, burst: 0, owned: false, ...hazard };
  state.hazards.push(h);
  return h;
}

/** A circle that strikes once when its warning is over. `burst` bullets fly out of it then, and `burns` seconds of fire stay. */
export function slam(state: GameState, look: HazardLook, x: number, y: number, radius: number, warn: number, more: Partial<Hazard> = {}): void {
  mark(state, look, { kind: 'circle', x, y, radius, warn, life: T.STRIKE_SHOWS, ...more });
}

/** A line of `width` that hurts for `life` seconds after its warning. `owned` ones follow the boss. */
export function beam(state: GameState, look: HazardLook, x: number, y: number, angle: number, length: number, width: number, warn: number, life: number, more: Partial<Hazard> = {}): void {
  mark(state, look, { kind: 'beam', x, y, radius: width / 2, angle, length, warn, life, ...more });
}

/** A ring that runs outward over the ground. She dashes through it. */
export function wave(state: GameState, look: HazardLook, x: number, y: number, reach: number): void {
  mark(state, look, { kind: 'wave', x, y, radius: 6, warn: 0, life: (reach - 6) / T.WAVE_SPEED, grow: T.WAVE_SPEED });
}

/** Ground that burns, or is slick with ink, for a while. */
export function puddle(state: GameState, look: HazardLook, x: number, y: number, radius: number, life: number, warn = 0): void {
  mark(state, look, { kind: 'pool', x, y, radius, warn, life, damage: T.POOL_DAMAGE });
}

/** One hit of the boss. She is safe for a moment after it, so that one pattern never takes all her health at once. */
export function bossHits(state: GameState, damage: number, dodging: boolean): boolean {
  if (state.bossGrace > 0) return false;
  if (!hurtPlayer(state, damage * lapScale(state) * powerDamage(state), dodging)) return false;
  state.bossGrace = T.BOSS_GRACE;
  return true;
}

/** Units from her centre to a line from (x, y). */
function offLine(state: GameState, h: Hazard): number {
  const dx = state.player.x - h.x;
  const dy = state.player.y - h.y;
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  const along = Math.max(0, Math.min(h.length, dx * ux + dy * uy));
  return Math.hypot(dx - ux * along, dy - uy * along);
}

export function updateHazards(state: GameState, dt: number, dodging: boolean): void {
  const { player } = state;
  const boss = state.enemies.find((e) => e.boss);
  // A burst adds bullets only, so the list does not grow while it is read.
  state.hazards = state.hazards.filter((h) => {
    if (h.owned) {
      if (!boss) return false;
      h.x = boss.x;
      h.y = boss.y;
    }
    if (h.warn > 0) {
      h.warn = Math.max(0, h.warn - dt);
      if (h.warn > 1e-9) return true;
      h.warn = 0;
    }
    const d = Math.hypot(player.x - h.x, player.y - h.y);
    if (!h.struck) {
      h.struck = true;
      if (h.kind !== 'wave') state.events.push({ type: 'bossStrike', look: h.look, x: h.x, y: h.y, radius: h.radius, big: h.kind === 'beam' || h.radius > 20 });
      if (h.kind === 'circle') {
        if (d <= h.radius + player.radius / 2) bossHits(state, h.damage, dodging);
        if (h.burst > 0) ring(state, T.BURST_BULLET[h.look], h.x, h.y, h.burst, T.BURST_SPEED, random(state) * Math.PI);
      }
    }
    h.life -= dt;
    if (h.kind === 'beam') {
      h.angle += h.spin * dt;
      if (offLine(state, h) <= h.radius + player.radius / 2) bossHits(state, h.damage, dodging);
    } else if (h.kind === 'wave') {
      const before = h.radius;
      h.radius += h.grow * dt;
      const inside = d >= before - T.WAVE_BAND && d <= h.radius + T.WAVE_BAND;
      // A wave that she dashed through is past her.
      if (inside && !h.hit && (dodging || bossHits(state, h.damage, false))) h.hit = true;
    } else if (h.kind === 'pool' && d <= h.radius) bossHits(state, h.damage, dodging);
    return h.life > 0;
  });
}

export function updateBullets(state: GameState, dt: number, dodging: boolean): void {
  const { player } = state;
  state.bullets = state.bullets.filter((s) => {
    s.age += dt;
    if (s.wait > 0) {
      s.wait -= dt;
      if (s.wait > 0) return true;
      if (s.aimSpeed > 0) {
        const a = Math.atan2(player.y - s.y, player.x - s.x);
        s.vx = Math.cos(a) * s.aimSpeed;
        s.vy = Math.sin(a) * s.aimSpeed;
      }
    } else if (s.stopAt > 0 && s.age >= s.stopAt) {
      // It hangs in the air, and then flies at her.
      s.stopAt = 0;
      s.wait = T.BULLET_HOLD;
      return true;
    }
    s.life -= dt;
    if (s.life <= 0) return false;
    const speed = Math.hypot(s.vx, s.vy);
    let angle = Math.atan2(s.vy, s.vx) + s.turn * dt;
    if (s.homing > 0) {
      const want = Math.atan2(player.y - s.y, player.x - s.x) - angle;
      const off = Math.atan2(Math.sin(want), Math.cos(want));
      angle += Math.max(-s.homing * dt, Math.min(s.homing * dt, off));
    }
    const next = Math.max(0, speed + s.speedUp * dt);
    s.vx = Math.cos(angle) * next;
    s.vy = Math.sin(angle) * next;
    // Short steps, so that a long step of the clock does not carry it over her.
    const n = Math.max(1, Math.ceil((next * dt) / 4));
    for (let i = 0; i < n; i++) {
      s.x += (s.vx * dt) / n;
      s.y += (s.vy * dt) / n;
      if (solidAt(state, s.x, s.y, 1)) return false;
      if ((s.x - player.x) ** 2 + (s.y - player.y) ** 2 > (s.radius + player.radius * T.BULLET_FORGIVES) ** 2) continue;
      if (bossHits(state, s.damage, dodging)) return false;
    }
    return true;
  });
}
