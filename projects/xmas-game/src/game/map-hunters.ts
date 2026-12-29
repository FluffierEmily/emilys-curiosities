import { hurtPlayer } from './attacks';
import { random } from './random';
import { lapScale, powerDamage } from './stages';
import { breakObstaclesIn, landsFree, leapEnemy, solidAt, walkEnemy } from './terrain';
import * as T from './tuning';
import type { GameState, HunterPhase, MapHunterKind, Snowman } from './types';

// The hunters of the maps: three for each biome. Each has a move of its own, and a way to beat it.

/** One step of one hunter. */
interface Turn {
  state: GameState;
  e: Snowman;
  h: HunterPhase;
  /** Its distance from her at the start of the step. */
  d: number;
  dt: number;
  dodging: boolean;
}

export function enter(h: HunterPhase, next: HunterPhase['state']): void {
  h.state = next;
  h.time = 0;
}

/** The length or the speed of an attack, which grows with her speed as the hunters do. */
export function withHerSpeed(state: GameState, base: number): number {
  return (base * state.stats.moveSpeed) / T.PLAYER_SPEED;
}

/** Units that a hunter moves in this step: a share of her speed, or a sprint until it has caught up. */
export function stride(state: GameState, h: HunterPhase, share: number, dt: number): number {
  return state.stats.moveSpeed * (h.sprint ? Math.max(T.HUNTER_SPRINT, share) : share) * h.pace * dt;
}

function hurt(t: Turn, damage: number): boolean {
  return hurtPlayer(t.state, damage * lapScale(t.state) * powerDamage(t.state), t.dodging, t.e);
}

function touches(t: Turn, slack = 0.5): boolean {
  const { player } = t.state;
  return Math.hypot(player.x - t.e.x, player.y - t.e.y) <= player.radius + t.e.radius + slack;
}

/** Turns its heading toward her by at most `rate` radians a second, and faces that way. */
function steer(t: Turn, rate: number): void {
  const { e, h, dt } = t;
  if (h.dirX === 0 && h.dirY === 0) {
    h.dirX = e.facingX;
    h.dirY = e.facingY;
  }
  const off = Math.atan2(h.dirX * e.facingY - h.dirY * e.facingX, h.dirX * e.facingX + h.dirY * e.facingY);
  const turn = Math.max(-rate * dt, Math.min(rate * dt, off));
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  [h.dirX, h.dirY] = [h.dirX * cos - h.dirY * sin, h.dirX * sin + h.dirY * cos];
  face(t);
}

/** It looks along its fixed direction instead of at her. */
function face(t: Turn): void {
  t.e.facingX = t.h.dirX;
  t.e.facingY = t.h.dirY;
}

function aim(t: Turn): void {
  t.h.dirX = t.e.facingX;
  t.h.dirY = t.e.facingY;
}

/** It goes toward her by `move`, but no nearer than `stop`. One that passes over everything goes straight. */
function approach(t: Turn, share: number, stop: number): void {
  const { state, e, h, d, dt } = t;
  if (d <= stop) return;
  const move = Math.min(stride(state, h, share, dt), d - stop);
  walkEnemy(state, e, e.facingX * move, e.facingY * move, dt);
}

/**
 * The place where she will be in `time` seconds if she walks on as she does now. The place where
 * she stands when that is inside something solid.
 */
function lead(t: Turn, time: number): { x: number; y: number } {
  const { player, stats } = t.state;
  const speed = Math.hypot(t.h.velX, t.h.velY);
  // A dash counts as a walk.
  const k = speed > stats.moveSpeed ? stats.moveSpeed / speed : 1;
  const x = player.x + t.h.velX * k * time;
  const y = player.y + t.h.velY * k * time;
  return landsFree(t.state, x, y, player.radius) ? { x, y } : { x: player.x, y: player.y };
}

/** A strike on the ground: it hurts her when she is inside, and it shows. */
function strike(t: Turn, x: number, y: number, radius: number, damage: number): void {
  const { player, events } = t.state;
  events.push({ type: 'hunterStrike', x, y, radius });
  if (Math.hypot(player.x - x, player.y - y) <= radius + player.radius / 2) hurt(t, damage);
}

/**
 * One step of a pounce: along its fixed direction, in short steps, so that a long step of the clock
 * does not carry it over her. Returns true in the step in which it first meets her.
 */
export function lunge(state: GameState, e: Snowman, h: HunterPhase, length: number, time: number, dt: number): boolean {
  const { player } = state;
  const reach = player.radius + e.radius;
  const move = (withHerSpeed(state, length) / time) * Math.max(0, Math.min(dt, time - (h.time - dt)));
  const n = Math.max(1, Math.ceil(move / 3));
  let met = false;
  e.facingX = h.dirX;
  e.facingY = h.dirY;
  for (let i = 0; i < n; i++) {
    e.x += (h.dirX * move) / n;
    e.y += (h.dirY * move) / n;
    if (h.hit || (player.x - e.x) ** 2 + (player.y - e.y) ** 2 > reach * reach) continue;
    h.hit = met = true;
  }
  return met;
}

/** Bolts fly on whatever the hunter does, until they hit her, a wall, or their end. */
function moveBolts(t: Turn): void {
  const { state, e, h, dt } = t;
  const { player } = state;
  h.bolts = h.bolts.filter((b) => {
    b.life -= dt;
    if (b.life <= 0) {
      if (!b.returns || b.back) return false;
      // The wrench turns round, and can hit her once more.
      b.back = true;
      b.hit = false;
      b.life = T.WRENCH.time * 3;
    }
    if (b.back) {
      const d = Math.hypot(e.x - b.x, e.y - b.y);
      if (d < e.radius) return false;
      const speed = Math.hypot(b.vx, b.vy);
      b.vx = ((e.x - b.x) / d) * speed;
      b.vy = ((e.y - b.y) / d) * speed;
    }
    const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 3));
    for (let i = 0; i < n; i++) {
      b.x += (b.vx * dt) / n;
      b.y += (b.vy * dt) / n;
      if (solidAt(state, b.x, b.y, 1)) {
        if (!b.returns) return false;
        // Cover turns the wrench round early. On its way back it passes.
        if (!b.back) b.life = 0;
      }
      if (b.hit || Math.hypot(player.x - b.x, player.y - b.y) > player.radius + T.BOLT_RADIUS) continue;
      b.hit = true;
      hurt(t, b.damage);
      if (!b.returns) return false;
    }
    return true;
  });
}

/** The marks on the ground count down, and each strikes at its end. */
function countMarks(t: Turn, damage: number): void {
  t.h.marks = t.h.marks.filter((m) => {
    m.time -= t.dt;
    if (m.time > 1e-9) return true;
    strike(t, m.x, m.y, m.radius, damage);
    return false;
  });
}

const rest = (t: Turn, seconds: number): void => {
  if (t.h.time >= seconds) enter(t.h, 'stalk');
};

/**
 * The run of the wreath and of the lemon: it gets ready with a line, and drives far past her with
 * only a little steering. A tree or a wall ends it early. Returns true in the step in which it ends.
 */
function charge(t: Turn, c: { ready: number; time: number; speed: number; steer: number; damage: number }): boolean {
  const { state, e, h, dt } = t;
  if (h.state === 'ready') {
    face(t);
    if (h.time < c.ready) return false;
    enter(h, 'act');
    h.hit = false;
    state.events.push({ type: 'leaped' });
    return false;
  }
  // Once past her it does not turn back.
  if (h.dirX * e.facingX + h.dirY * e.facingY > 0.5) steer(t, c.steer);
  face(t);
  const move = withHerSpeed(state, c.speed) * dt;
  const stopped = leapEnemy(state, e, h.dirX * move, h.dirY * move);
  if (!h.hit && touches(t)) {
    h.hit = true;
    hurt(t, c.damage);
  }
  return stopped || h.time >= c.time;
}

function getReady(t: Turn): void {
  enter(t.h, 'ready');
  aim(t);
  t.h.hit = false;
  t.state.events.push({ type: 'leapReady' });
}

const STEPS: Record<MapHunterKind, (t: Turn) => void> = {
  // ------------------------------------------------------------------------- Winter forest

  /** It rolls past her, turns round, and comes again. A step aside lets it roll by. */
  rollingWreath(t) {
    const { h, d } = t;
    if (h.state === 'stalk') {
      if (d <= T.WREATH.range && !h.sprint) return getReady(t);
      return approach(t, T.WREATH.walk, 0);
    }
    if (h.state === 'rest') return rest(t, T.WREATH.rest);
    if (charge(t, T.WREATH)) enter(h, 'rest');
  },

  /** It marches faster than she walks and bites, until its spring has run down. Then it is weak. */
  nutcracker(t) {
    const { h, d, dt } = t;
    if (h.state === 'rest') {
      if (h.time >= T.NUTCRACKER.rest) {
        enter(h, 'stalk');
        h.count = 0;
      }
      return;
    }
    // The spring runs down only near her. `count` is the time that it has run.
    if (d <= T.HUNTER_SPRINT_DISTANCE) h.count += dt;
    if (h.count >= T.NUTCRACKER.wound) return enter(h, 'rest');
    h.wait = Math.max(0, h.wait - dt);
    // It bites through branches.
    breakObstaclesIn(t.state, t.e.x, t.e.y, t.e.radius + 2);
    approach(t, T.NUTCRACKER.speed, t.state.player.radius + t.e.radius);
    if (h.wait <= 0 && touches(t) && hurt(t, T.NUTCRACKER.damage)) h.wait = T.NUTCRACKER.interval;
  },

  /** It stands still as a tree while she faces it, and runs at her when she turns her back. */
  oldFir(t) {
    const { state, e, h, d } = t;
    const { player } = state;
    if (h.state === 'rest') return rest(t, T.FIR.rest);
    const seen = -(player.facingX * e.facingX + player.facingY * e.facingY) > T.FIR.sight;
    h.aimed = seen && d <= T.FIR.range;
    if (h.aimed) {
      h.lost = 0;
      return;
    }
    approach(t, T.FIR.speed, player.radius + e.radius);
    if (touches(t) && hurt(t, T.FIR.damage)) enter(h, 'rest');
  },

  // ------------------------------------------------------------------------- Frozen lake

  /** It swims under the ice, where no snowball hits it, and bursts out where she is about to be. */
  icePike(t) {
    const { state, e, h, d, dt } = t;
    if (h.state === 'stalk') {
      if (d > T.PIKE.range || h.sprint) return approach(t, T.PIKE.speed, 0);
      enter(h, 'ready');
      h.marks = [{ ...lead(t, T.PIKE.ready), radius: T.PIKE.radius, time: T.PIKE.ready, full: T.PIKE.ready }];
      state.events.push({ type: 'leapReady' });
      return;
    }
    if (h.state === 'rest') return rest(t, T.PIKE.rest);
    const m = h.marks[0];
    if (m) {
      const k = Math.min(1, dt / Math.max(dt, m.time));
      e.x += (m.x - e.x) * k;
      e.y += (m.y - e.y) * k;
    }
    countMarks(t, T.PIKE.damage);
    if (h.marks.length === 0) enter(h, 'rest');
  },

  /** A flying syringe that jabs three times in a row, and then sticks in the ground. */
  fluShot(t) {
    const { state, h, d } = t;
    if (h.state === 'stalk') {
      if (d > T.FLU_SHOT.range || h.sprint) return approach(t, T.FLU_SHOT.speed, 0);
      h.count = 0;
      h.aimed = false;
      return getReady(t);
    }
    if (h.state === 'ready') {
      if (!h.aimed) aim(t);
      if (h.time >= T.FLU_SHOT.ready - T.FLU_SHOT.aimLead) h.aimed = true;
      face(t);
      if (h.time < T.FLU_SHOT.ready) return;
      enter(h, 'act');
      h.hit = false;
      state.events.push({ type: 'leaped' });
      return;
    }
    if (h.state === 'rest') {
      face(t);
      return rest(t, T.FLU_SHOT.rest);
    }
    if (lunge(state, t.e, h, T.FLU_SHOT.length, T.FLU_SHOT.time, t.dt)) hurt(t, T.FLU_SHOT.damage);
    if (h.time < T.FLU_SHOT.time) return;
    h.count++;
    h.aimed = false;
    enter(h, h.count < T.FLU_SHOT.jabs ? 'ready' : 'rest');
  },

  /** A heavy machine that turns slowly and crushes everything. Its plow stops snowballs from the front. */
  iceResurfacer(t) {
    const { state, e, h, dt } = t;
    const toX = e.facingX;
    const toY = e.facingY;
    steer(t, withHerSpeed(state, T.RESURFACER.turn));
    // It slows down in a turn, or it would drive in a circle round her.
    const ahead = h.dirX * toX + h.dirY * toY;
    const move = stride(state, h, T.RESURFACER.speed, dt) * Math.max(0.15, ahead);
    h.wait = Math.max(0, h.wait - dt);
    breakObstaclesIn(state, e.x + h.dirX * move, e.y + h.dirY * move, e.radius + 1, true);
    if (!touches(t, -1)) walkEnemy(state, e, h.dirX * move, h.dirY * move, dt);
    if (h.wait <= 0 && touches(t) && hurt(t, T.RESURFACER.damage)) h.wait = T.RESURFACER.interval;
  },

  // ------------------------------------------------------------------------- Dresden

  /** A letter that flies faster the longer she leaves it. Every hit makes it start again. */
  finalNotice(t) {
    const { state, e, h, dt } = t;
    if (h.state === 'rest') return rest(t, T.NOTICE.rest);
    if (e.hitTimer > 0) h.count = 0;
    h.count += dt;
    approach(t, noticeSpeed(h), state.player.radius + e.radius);
    if (!touches(t) || !hurt(t, T.NOTICE.damage)) return;
    enter(h, 'rest');
    h.count = 0;
  },

  /** It hops after her and stamps three times. Each circle is larger than the one before. */
  rubberStamp(t) {
    const { state, e, h, d, dt } = t;
    const s = T.STAMP;
    if (h.state === 'stalk') {
      h.lift = Math.abs(Math.sin(h.time * 7)) * 0.4;
      if (d > s.range || h.sprint) return approach(t, s.speed, 0);
      h.count = 0;
      enter(h, 'ready');
    }
    if (h.state === 'rest') {
      h.lift = 0;
      return rest(t, s.rest);
    }
    if (h.marks.length === 0) {
      const radius = s.radii[h.count]!;
      h.marks = [{ ...lead(t, s.ready), radius, time: s.ready, full: s.ready }];
      h.count++;
      h.time = 0;
      state.events.push({ type: 'leapReady' });
    }
    const m = h.marks[0]!;
    const k = Math.min(1, dt / Math.max(dt, m.time));
    e.x += (m.x - e.x) * k;
    e.y += (m.y - e.y) * k;
    h.lift = Math.sin(Math.min(1, h.time / s.ready) * Math.PI) * 1.6;
    countMarks(t, s.damage);
    if (h.marks.length === 0 && h.count >= s.radii.length) enter(h, 'rest');
  },

  /** It floats at a distance and throws a ring of rays with gaps. Walls stop the rays. */
  moravianStar(t) {
    const { state, e, h, d } = t;
    const s = T.STAR;
    if (h.state === 'stalk') {
      const free = inOpen(t);
      approach(t, s.speed, free ? s.stand : 0);
      if (free && h.time >= s.interval && d <= s.range && !h.sprint) getReady(t);
      return;
    }
    if (h.state === 'ready') {
      if (h.time < s.ready) return;
      const speed = withHerSpeed(state, s.boltSpeed);
      // One ray flies to where she will be; the others leave the same gap between them.
      const at = lead(t, d / speed);
      const first = Math.atan2(at.y - e.y, at.x - e.x);
      for (let i = 0; i < s.rays; i++) {
        const a = first + (i / s.rays) * Math.PI * 2;
        h.bolts.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: s.boltLife, damage: s.damage, hit: false, back: false, returns: false });
      }
      state.events.push({ type: 'leaped' });
      return enter(h, 'rest');
    }
    rest(t, s.rest);
  },

  // ------------------------------------------------------------------------- Sandy Hook

  /** It swoops and steals a dash, and flies off with it. Whoever shoots it down gets the dash back. */
  gullThief(t) {
    const { state, e, h, d, dt } = t;
    const { player } = state;
    const s = T.GULL;
    h.lift = h.state === 'act' ? 0.2 : Math.min(0.5, h.lift + dt * 2);
    if (h.state === 'stalk') {
      if (d > s.range || h.sprint) return approach(t, s.speed, 0);
      return getReady(t);
    }
    if (h.state === 'ready') {
      if (h.time < s.ready * 0.6) aim(t);
      face(t);
      if (h.time < s.ready) return;
      enter(h, 'act');
      state.events.push({ type: 'leaped' });
      return;
    }
    if (h.state === 'act') {
      if (lunge(state, e, h, s.length, s.time, dt) && hurt(t, s.damage) && !e.stun && player.dashCharges > 0) {
        if (player.dashCharges >= state.stats.dashCharges) player.dashRecharge = T.DASH_RECHARGE;
        player.dashCharges--;
        h.count = 1;
        state.events.push({ type: 'dashStolen' });
      }
      if (h.time >= s.time) enter(h, h.count > 0 ? 'wander' : 'rest');
      return;
    }
    if (h.state === 'rest') return rest(t, s.rest);
    // Round her at a distance that her snowballs reach, with the dash in its beak.
    const out = d > s.orbit ? 0.5 : -0.5;
    const move = state.stats.moveSpeed * s.speed * h.pace * dt;
    const x = e.facingX * out - e.facingY * 0.87;
    const y = e.facingY * out + e.facingX * 0.87;
    // It goes along with her, or she would walk out of the range of her throws.
    const speed = Math.hypot(h.velX, h.velY);
    const along = speed > state.stats.moveSpeed ? state.stats.moveSpeed / speed : 1;
    e.x += x * move + h.velX * along * dt;
    e.y += y * move + h.velY * along * dt;
    e.facingX = x;
    e.facingY = y;
    // While it holds the dash, hers does not come back.
    player.dashRecharge = Math.max(player.dashRecharge, T.DASH_RECHARGE);
    if (h.time < s.keep) return;
    h.count = 0;
    enter(h, 'stalk');
  },

  /** The ghost of a pirate. His cannon balls fall where she will be if she walks straight on. */
  captainKidd(t) {
    const { state, h, d } = t;
    const s = T.KIDD;
    if (h.state === 'rest') return rest(t, s.rest);
    approach(t, s.speed, s.stand);
    if (h.state === 'stalk') {
      if (d > s.range || h.time < 0.5) return;
      h.count = 0;
      enter(h, 'act');
    }
    if (h.time < h.count * s.gap) return;
    if (h.count >= s.shots) return enter(h, 'rest');
    h.count++;
    h.marks.push({ ...lead(t, s.fall), radius: s.radius, time: s.fall, full: s.fall });
    state.events.push({ type: 'cannon' });
  },

  /** The ghost of the keeper of the lighthouse. His beam turns after her: near him she is faster than it. */
  lightKeeper(t) {
    const { state, e, h, d, dt } = t;
    const { player } = state;
    const s = T.KEEPER;
    if (h.state === 'stalk') {
      h.reach = 0;
      if (d > s.range || h.sprint || !inOpen(t)) return approach(t, s.speed, 0);
      getReady(t);
      // The beam starts beside her, on a random side.
      h.count = random(state) < 0.5 ? -1 : 1;
      const a = Math.atan2(e.facingY, e.facingX) - h.count * s.start;
      h.dirX = Math.cos(a);
      h.dirY = Math.sin(a);
      return;
    }
    if (h.state === 'rest') return rest(t, s.rest);
    // He stops at a wall, or his light would end in it.
    const [fromX, fromY] = [e.x, e.y];
    approach(t, s.walk, s.near);
    if (!inOpen(t)) [e.x, e.y] = [fromX, fromY];
    const toX = e.facingX;
    const toY = e.facingY;
    if (h.state === 'act') sweep(t, withHerSpeed(state, s.turn));
    // Walls and trees stop the light. He looks at her, and the beam turns by itself.
    const length = withHerSpeed(state, s.length);
    let reach = e.radius;
    while (reach < length && !solidAt(state, e.x + h.dirX * reach, e.y + h.dirY * reach, 1)) reach += 4;
    h.reach = Math.min(reach, length);
    if (h.state === 'ready') {
      if (h.time < s.ready) return;
      enter(h, 'act');
      h.wait = 0;
      return;
    }
    h.wait = Math.max(0, h.wait - dt);
    const along = (h.dirX * toX + h.dirY * toY) * d;
    const beside = Math.abs(h.dirX * toY - h.dirY * toX) * d;
    const lit = along > 0 && along <= h.reach + player.radius && beside <= along * s.spread + player.radius / 2;
    if (lit && h.wait <= 0 && hurt(t, s.damage)) h.wait = s.interval;
    if (h.time < s.time) return;
    h.reach = 0;
    enter(h, 'rest');
  },

  // ------------------------------------------------------------------------- New Jersey suburb

  /** They clamp onto her from a distance, and shock her unless she gets far away or behind something. */
  jumperCables(t) {
    const { state, e, h, d } = t;
    const { player } = state;
    const s = T.CABLES;
    if (h.state === 'rest') return rest(t, s.rest);
    if (h.state === 'stalk') {
      approach(t, s.speed, player.radius + e.radius);
      if (d <= s.range && !h.sprint && clear(t)) {
        enter(h, 'act');
        state.events.push({ type: 'clamped' });
      }
      return;
    }
    approach(t, s.drag, player.radius + e.radius);
    if (t.dodging || d > withHerSpeed(state, s.length) || !clear(t)) return enter(h, 'rest');
    if (h.time < s.time) return;
    if (hurt(t, s.damage)) state.events.push({ type: 'shocked' });
    enter(h, 'rest');
  },

  /** His wrench flies past her and comes back to his hand. */
  mechanic(t) {
    const { state, e, h, d } = t;
    const s = T.WRENCH;
    if (h.state === 'stalk') {
      approach(t, s.speed, s.stand);
      if (d <= s.range && !h.sprint && h.time >= s.interval && h.bolts.length === 0) getReady(t);
      return;
    }
    if (h.state === 'ready') {
      if (h.time < s.ready * 0.6) aim(t);
      face(t);
      if (h.time < s.ready) return;
      const speed = withHerSpeed(state, s.length) / s.time;
      h.bolts.push({ x: e.x, y: e.y, vx: h.dirX * speed, vy: h.dirY * speed, life: s.time, damage: s.damage, hit: false, back: false, returns: true });
      state.events.push({ type: 'leaped' });
      return enter(h, 'act');
    }
    // He goes on after her while it flies, so that it comes back on a line of its own.
    approach(t, s.speed, s.stand);
    if (h.bolts.length === 0) enter(h, 'stalk');
  },

  /** A bad used car. It drives through trees at her, and leaks a trail of puddles that slow her. */
  lemon(t) {
    const { state, e, h, d, dt } = t;
    const s = T.LEMON;
    if (h.state === 'rest') return rest(t, s.rest);
    if (h.state === 'stalk') {
      if (d <= s.range && !h.sprint) return getReady(t);
      breakObstaclesIn(state, e.x + e.facingX * 3, e.y + e.facingY * 3, e.radius + 1, true);
      return approach(t, s.walk, 0);
    }
    if (h.state === 'act') {
      breakObstaclesIn(state, e.x + h.dirX * 4, e.y + h.dirY * 4, e.radius + 2, true);
      h.wait -= dt;
      if (h.wait <= 0) {
        h.wait = s.leak;
        state.zones.push({ id: state.nextId++, kind: 'puddle', x: e.x, y: e.y, radius: s.puddle, warn: 0, life: s.puddleLife });
      }
    }
    if (charge(t, s)) enter(h, 'rest');
  },
};

/**
 * Turns the beam toward her, always the same way round: `count` is 1 or -1. It stays on her once it
 * has her, but it does not turn back for her when she has got behind it.
 */
function sweep(t: Turn, rate: number): void {
  const { e, h, dt } = t;
  const full = Math.PI * 2;
  const off = Math.atan2(h.dirX * e.facingY - h.dirY * e.facingX, h.dirX * e.facingX + h.dirY * e.facingY) * h.count;
  const turn = Math.min(rate * dt, off < -T.KEEPER.back ? off + full : Math.max(-rate * dt, off)) * h.count;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  [h.dirX, h.dirY] = [h.dirX * cos - h.dirY * sin, h.dirX * sin + h.dirY * cos];
}

/** Whether it is over open ground, where what it throws can get out and her snowballs can get in. */
function inOpen(t: Turn): boolean {
  return !solidAt(t.state, t.e.x, t.e.y, t.e.radius);
}

/** Whether nothing solid lies between it and her. */
function clear(t: Turn): boolean {
  const { e, d, state } = t;
  for (let at = 4; at < d; at += 4) if (solidAt(state, e.x + e.facingX * at, e.y + e.facingY * at, 0)) return false;
  return true;
}

/** The length of the line that warns of the attack of a hunter of a map, or 0 for none. */
export function aimLength(state: GameState, e: Snowman): number {
  const h = e.hunt;
  if (h?.state !== 'ready') return 0;
  if (e.kind === 'rollingWreath') return withHerSpeed(state, T.WREATH.speed * T.WREATH.time);
  if (e.kind === 'lemon') return withHerSpeed(state, T.LEMON.speed * T.LEMON.time);
  if (e.kind === 'fluShot') return h.aimed ? withHerSpeed(state, T.FLU_SHOT.length) : 0;
  if (e.kind === 'gullThief') return withHerSpeed(state, T.GULL.length);
  return e.kind === 'mechanic' ? withHerSpeed(state, T.WRENCH.length) : 0;
}

/** Speed of the letter now, as a share of her walking speed. */
export function noticeSpeed(h: HunterPhase): number {
  return Math.min(T.NOTICE.fastest, T.NOTICE.speed + T.NOTICE.growth * h.count);
}

/** One step of a hunter of a map, at distance `d` from her. */
export function stepMapHunter(state: GameState, e: Snowman, h: HunterPhase, d: number, dt: number, dodging: boolean): void {
  const { player } = state;
  const t: Turn = { state, e, h, d, dt, dodging };
  h.velX = h.seen && dt > 0 ? (player.x - h.herX) / dt : 0;
  h.velY = h.seen && dt > 0 ? (player.y - h.herY) / dt : 0;
  h.herX = player.x;
  h.herY = player.y;
  h.seen = true;
  STEPS[e.kind as MapHunterKind](t);
  moveThrown(state, e, h, d, dt, dodging);
}

/** One step of what a hunter threw before: rays, a wrench, and cannon balls go on whatever it does. */
export function moveThrown(state: GameState, e: Snowman, h: HunterPhase, d: number, dt: number, dodging: boolean): void {
  const t: Turn = { state, e, h, d, dt, dodging };
  if (h.bolts.length > 0) moveBolts(t);
  if (e.kind === 'captainKidd' && h.marks.length > 0) countMarks(t, T.KIDD.damage);
}

/**
 * What a snowball that flies along (vx, vy) does to a hunter: the share of its damage, or null when
 * it can't be hit at all. 0 means that the ball stops and does nothing.
 */
export function snowballShare(e: Snowman, vx: number, vy: number): number | null {
  if (e.boss) return e.boss.hidden ? null : e.boss.state === 'stagger' ? T.BOSS_OPEN : 1;
  const h = e.hunt;
  if (!h) return 1;
  // Under the ice.
  if (e.kind === 'icePike') return h.state === 'rest' ? T.PIKE.weak : null;
  if (e.kind === 'nutcracker' && h.state === 'rest') return T.NUTCRACKER.weak;
  if (e.kind === 'iceResurfacer') {
    const speed = Math.hypot(vx, vy) || 1;
    return -(vx * h.dirX + vy * h.dirY) / speed > T.RESURFACER.front ? 0 : 1;
  }
  return 1;
}

/** A gull that falls with a stolen dash gives it back. */
export function giveBackDash(state: GameState, e: Snowman): void {
  const { player, stats } = state;
  if (e.kind !== 'gullThief' || !e.hunt || e.hunt.count === 0 || player.dashCharges >= stats.dashCharges) return;
  player.dashCharges++;
  player.dashRecharge = player.dashCharges < stats.dashCharges ? T.DASH_RECHARGE : 0;
  state.events.push({ type: 'dashReturned' });
}
