import { random } from './random';
import { breakObstaclesIn, freeSpot } from './terrain';
import { angleToHer, beam, beats, bossHits, cue, fan, puddle, ring, shoot, slam, swing, wave, type Turn } from './boss-fight';
import * as T from './tuning';
import type { BossKind, BossPhase, Snowman } from './types';

// What each boss does. An attack is a function that runs once in each step until it returns true.
// Its cues are seconds from its start. Every attack that hurts a lot shows a mark on the ground first.

export interface Attack {
  /** The least phase in which it comes: 2 is after half of its health. */
  phase: 1 | 2;
  run: (c: Turn) => boolean;
}

export interface BossScript {
  /** How it moves between two attacks. */
  move: (c: Turn) => void;
  attacks: Record<string, Attack>;
}

const TAU = Math.PI * 2;

/** Goes toward a point at `speed`, faster when she is far away. */
function glide(c: Turn, x: number, y: number, speed: number): void {
  const dx = x - c.e.x;
  const dy = y - c.e.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return;
  const move = Math.min(d, speed * (c.d > T.BOSS_FAR ? T.BOSS_CATCH_UP : 1) * c.dt);
  c.e.x += (dx / d) * move;
  c.e.y += (dy / d) * move;
}

function look(e: Snowman, x: number, y: number): void {
  const d = Math.hypot(x, y);
  if (d < 1e-6) return;
  e.facingX = x / d;
  e.facingY = y / d;
}

/** The share of the height of a way round her. The view is narrow in landscape, and a boss is tall. */
const FLAT = 0.7;

/** Circles round her at `reach`. */
function orbit(c: Turn, reach: number, speed: number): void {
  const { e, b, state } = c;
  const { player } = state;
  const a = Math.atan2(e.y - player.y, e.x - player.x) + b.side * 0.5;
  const x = e.x;
  const y = e.y;
  glide(c, player.x + Math.cos(a) * reach, player.y + Math.sin(a) * reach * FLAT, speed);
  look(e, e.x - x, e.y - y);
}

/** Runs along its fixed direction, and hits her on the way. */
function rush(c: Turn, speed: number, damage = T.BOSS_HEAVY_DAMAGE): void {
  const { e, b, state, dt } = c;
  const move = speed * dt;
  const n = Math.max(1, Math.ceil(move / 4));
  for (let i = 0; i < n; i++) {
    e.x += (b.dirX * move) / n;
    e.y += (b.dirY * move) / n;
    touch(c, damage);
  }
  look(e, b.dirX, b.dirY);
  breakObstaclesIn(state, e.x, e.y, e.radius + 2, true);
}

function touch(c: Turn, damage: number): void {
  const { e, state } = c;
  const reach = e.radius + state.player.radius;
  if ((e.x - state.player.x) ** 2 + (e.y - state.player.y) ** 2 <= reach * reach) bossHits(state, damage, c.b.dodged);
}

/** Fixes its direction on her and shows the line of its run. */
function aimRun(c: Turn, length: number, warn: number, width: number): void {
  const a = angleToHer(c);
  c.b.dirX = Math.cos(a);
  c.b.dirY = Math.sin(a);
  look(c.e, c.b.dirX, c.b.dirY);
  beam(c.state, 'run', c.e.x, c.e.y, a, length, width, warn, 0, { damage: 0 });
  c.state.events.push({ type: 'leapReady' });
}

/** Which of the parts of an attack this is, and the seconds in it. */
function part(b: BossPhase, length: number): { i: number; t: number } {
  const i = Math.floor(b.time / length);
  return { i, t: b.time - i * length };
}

// ---------------------------------------------------------------------------
// Frosthorn, the stag of the winter forest: it circles her, runs, and sheds ice.
// ---------------------------------------------------------------------------

const stag: BossScript = {
  move: (c) => orbit(c, 92, 80),
  attacks: {
    /** Three runs. Ice breaks out of the ground behind it. */
    charge: {
      phase: 1,
      run: (c) => {
        const { b, e, state } = c;
        const { i, t } = part(b, 1.45);
        if (i > 2) return true;
        if (cue(c, i * 1.45)) aimRun(c, 170, 0.65, e.radius * 2);
        if (t >= 0.65 && t < 1.27) rush(c, 275);
        beats(c, i * 1.45 + 0.7, 0.11, 5, () => slam(state, 'ice', e.x - b.dirX * 14, e.y - b.dirY * 14, 12, 0.7, { burst: b.level === 2 ? 4 : 0 }));
        return false;
      },
    },
    /** Fans of icicles from its antlers. Each one leaves gaps where the one before had none. */
    antlers: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        look(e, state.player.x - e.x, state.player.y - e.y);
        const count = b.level === 2 ? 5 : 4;
        beats(c, 0.6, 0.55, count, (i) => fan(state, 'icicle', e.x, e.y - 14, angleToHer(c, e.x, e.y - 14), i % 2 === 0 ? 7 : 8, 1.5, 92));
        return b.time >= 0.9 + count * 0.55;
      },
    },
    /** Spikes grow round her, one after another, and one always under her. */
    frost: {
      phase: 1,
      run: (c) => {
        const { state, b } = c;
        orbit(c, 105, 50);
        const { player } = state;
        beats(c, 0.2, 0.17, 14, (i) => {
          const a = random(state) * TAU;
          const far = i % 3 === 0 ? 0 : 22 + random(state) * 60;
          slam(state, 'ice', player.x + Math.cos(a) * far, player.y + Math.sin(a) * far, 17, 0.95);
        });
        return b.time >= 3.4;
      },
    },
    /** It stands still, and the northern lights turn round it in three arms. */
    aurora: {
      phase: 2,
      run: (c) => {
        const { state, e, b } = c;
        if (cue(c, 0)) {
          b.angle = random(state) * TAU;
          state.events.push({ type: 'bossRoar' });
        }
        beats(c, 0.7, 0.11, 34, (i) => {
          for (let k = 0; k < 3; k++) shoot(state, i % 2 === 0 ? 'icicle' : 'ornament', e.x, e.y, b.angle + (k / 3) * TAU + i * 0.19 * b.side, 68);
        });
        if (cue(c, 4.7)) wave(state, 'ice', e.x, e.y, 170);
        return b.time >= 5.4;
      },
    },
  },
};

// ---------------------------------------------------------------------------
// The Waiting Room, the clock of the frozen lake: it blinks round her, and its hands sweep the ice.
// ---------------------------------------------------------------------------

const clock: BossScript = {
  /** It fades, and comes back at another hour round her. */
  move: (c) => {
    const { b, e, state } = c;
    if (cue(c, 0.15)) {
      const a = Math.round(random(state) * 12) * (TAU / 12);
      const spot = freeSpot(state, state.player.x + Math.cos(a) * 84, state.player.y + Math.sin(a) * 84 * FLAT, 8);
      b.toX = spot.x;
      b.toY = spot.y;
      state.events.push({ type: 'bossBlink', x: e.x, y: e.y, toX: spot.x, toY: spot.y });
    }
    b.hidden = b.time >= 0.15 && b.time < 0.7;
    if (cue(c, 0.45)) {
      e.x = b.toX;
      e.y = b.toY;
    }
  },
  attacks: {
    /** Both hands become light and sweep round. She walks with them, or dashes through. */
    hands: {
      phase: 1,
      run: (c) => {
        const { state, b } = c;
        if (cue(c, 0)) {
          const a = angleToHer(c);
          const life = b.level === 2 ? 5 : 4;
          b.angle = a;
          beam(state, 'light', c.e.x, c.e.y, a + 1.2 * b.side, 210, 9, 1, life, { spin: 0.62 * b.side, owned: true, damage: T.BOSS_BEAM_DAMAGE });
          beam(state, 'light', c.e.x, c.e.y, a + Math.PI + 0.6 * b.side, 150, 13, 1, life, { spin: 0.36 * b.side, owned: true, damage: T.BOSS_BEAM_DAMAGE });
        }
        beats(c, 1.4, 1, b.level === 2 ? 5 : 4, (i) => ring(state, 'tick', c.e.x, c.e.y, 10, 48, i * 0.31));
        return b.time >= (b.level === 2 ? 6.2 : 5.2);
      },
    },
    /** Twelve numerals stand round her, and fly at her one after another. */
    numerals: {
      phase: 1,
      run: (c) => {
        const { state, b } = c;
        const rounds = b.level === 2 ? 2 : 1;
        beats(c, 0.1, 2.3, rounds, (r) => {
          const { x, y } = state.player;
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * TAU - Math.PI / 2;
            shoot(state, 'numeral', x + Math.cos(a) * 84, y + Math.sin(a) * 84, a, 0, { wait: 0.9 + (r % 2 === 0 ? i : 11 - i) * 0.13, aimSpeed: 128, life: 1.6, radius: 4 });
          }
        });
        return b.time >= 0.9 + rounds * 2.3;
      },
    },
    /** It strikes the hour: rings with one gap, and the gap moves on. */
    chime: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        if (cue(c, 0)) b.angle = angleToHer(c);
        beats(c, 0.6, 0.62, 5, (i) => {
          ring(state, 'tick', e.x, e.y, 22, 66, b.angle + 0.2 + i * 0.55 * b.side, 3);
          state.events.push({ type: 'bossStrike', look: 'light', x: e.x, y: e.y, radius: 18, big: false });
        });
        return b.time >= 4;
      },
    },
    /** Time stops: what it threw hangs in the air, and then all of it turns to her. */
    timeStop: {
      phase: 2,
      run: (c) => {
        const { state, e, b } = c;
        beats(c, 0.5, 0.8, 3, (i) => ring(state, 'tick', e.x, e.y, 12, 105, i * 0.26, 0, { stopAt: 0.75, aimSpeed: 96, life: 3.2 }));
        if (cue(c, 1.3)) state.events.push({ type: 'bossRoar' });
        beats(c, 2.4, 0.4, 4, () => slam(state, 'light', state.player.x, state.player.y, 20, 0.8));
        return b.time >= 5;
      },
    },
  },
};

// ---------------------------------------------------------------------------
// The Fine Print, the paper dragon of Dresden: it never stops flying, and its letters rain.
// ---------------------------------------------------------------------------

/** Flies on, and turns toward a point by at most `rate` radians a second. */
function fly(c: Turn, x: number, y: number, speed: number, rate: number): void {
  const { e, b, dt } = c;
  const want = Math.atan2(y - e.y, x - e.x) - b.angle;
  const off = Math.atan2(Math.sin(want), Math.cos(want));
  b.angle += Math.max(-rate * dt, Math.min(rate * dt, off));
  const move = speed * (c.d > T.BOSS_FAR ? T.BOSS_CATCH_UP : 1) * dt;
  e.x += Math.cos(b.angle) * move;
  e.y += Math.sin(b.angle) * move;
  look(e, Math.cos(b.angle), Math.sin(b.angle));
}

/** Its way in and out of the view: a loose figure of eight round her. */
function weave(c: Turn, speed: number): void {
  const { player, time } = c.state;
  fly(c, player.x + Math.sin(time * 0.9) * 92, player.y + Math.sin(time * 1.8) * 58, speed, 2.6);
}

const dragon: BossScript = {
  move: (c) => weave(c, 98),
  attacks: {
    /** Letters in threes from its mouth. */
    spray: {
      phase: 1,
      run: (c) => {
        weave(c, 80);
        beats(c, 0.4, 0.3, c.b.level === 2 ? 11 : 8, () => fan(c.state, 'letter', c.e.x, c.e.y, angleToHer(c), 3, 0.5, 88));
        return c.b.time >= 3.6;
      },
    },
    /** DENIED, DENIED, DENIED: stamps fall where she walks to. */
    stamps: {
      phase: 1,
      run: (c) => {
        weave(c, 90);
        const { state, b } = c;
        beats(c, 0.2, 0.48, b.level === 2 ? 8 : 6, () => {
          const { player } = state;
          slam(state, 'stamp', player.x + b.herVX * 0.7, player.y + b.herVY * 0.7, 25, 0.85, { burst: b.level === 2 ? 6 : 0 });
        });
        return b.time >= (b.level === 2 ? 4.9 : 4);
      },
    },
    /** It dives across her, and letters fall off both sides and slowly gain speed. */
    swoop: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        const { i, t } = part(b, 1.7);
        if (i > 1) return true;
        if (t < 0.7) {
          if (cue(c, i * 1.7)) aimRun(c, 230, 0.7, e.radius * 2);
        } else if (t < 1.5) {
          rush(c, 290);
          b.angle = Math.atan2(b.dirY, b.dirX);
        }
        beats(c, i * 1.7 + 0.74, 0.09, 8, () => {
          for (const side of [-1, 1]) shoot(state, 'letter', e.x, e.y, b.angle + (side * Math.PI) / 2, 8, { speedUp: 48, life: 3.5 });
        });
        return false;
      },
    },
    /** It closes a circle round her, and the letters come inward. */
    coil: {
      phase: 2,
      run: (c) => {
        const { state, e, b } = c;
        const { player } = state;
        if (cue(c, 0)) {
          b.toX = player.x;
          b.toY = player.y;
          state.events.push({ type: 'bossRoar' });
        }
        const a = Math.atan2(e.y - b.toY, e.x - b.toX) + 0.5;
        fly(c, b.toX + Math.cos(a) * 96, b.toY + Math.sin(a) * 96, 215, 6);
        beats(c, 0.8, 0.14, 24, (i) => shoot(state, 'letter', e.x, e.y, Math.atan2(b.toY - e.y, b.toX - e.x) + (i % 2 === 0 ? 0.3 : -0.3), 52));
        if (cue(c, 4.4)) slam(state, 'stamp', b.toX, b.toY, 46, 1, { burst: 14 });
        return b.time >= 5.5;
      },
    },
  },
};

// ---------------------------------------------------------------------------
// Old Barnacle, the kraken of Sandy Hook: it dives, comes up near her, and beats the sand.
// ---------------------------------------------------------------------------

const kraken: BossScript = {
  /** It dives, and the ground shows where it comes up. */
  move: (c) => {
    const { state, e, b } = c;
    if (cue(c, 0.1)) {
      const a = random(state) * TAU;
      const spot = freeSpot(state, state.player.x + Math.cos(a) * 78, state.player.y + Math.sin(a) * 78 * FLAT, 10);
      b.toX = spot.x;
      b.toY = spot.y;
      state.events.push({ type: 'bossBlink', x: e.x, y: e.y, toX: spot.x, toY: spot.y });
      slam(state, 'tentacle', spot.x, spot.y, 38, 1);
    }
    b.hidden = b.time >= 0.1 && b.time < 1.1;
    if (cue(c, 0.6)) {
      e.x = b.toX;
      e.y = b.toY;
    }
  },
  attacks: {
    /** Arms fall on the sand in a fan, and then in the gaps of the first one. */
    arms: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        beats(c, 0.1, 0.95, b.level === 2 ? 4 : 3, (i) => {
          const a = angleToHer(c);
          const n = i % 2 === 0 ? 5 : 4;
          for (let k = 0; k < n; k++) beam(state, 'tentacle', e.x, e.y, a + (k - (n - 1) / 2) * 0.48, 165, 15, 0.85, 0.25, { owned: true });
        });
        return b.time >= (b.level === 2 ? 4.3 : 3.4);
      },
    },
    /** Ink falls from above and stays. */
    ink: {
      phase: 1,
      run: (c) => {
        const { state, b } = c;
        beats(c, 0.2, 0.3, 9, (i) => {
          const { player } = state;
          const near = i % 3 === 0 ? 0 : 1;
          const x = player.x + swing(state) * 75 * near;
          const y = player.y + swing(state) * 75 * near;
          slam(state, 'ink', x, y, 18, 0.95);
          puddle(state, 'ink', x, y, 16, 4, 0.98);
        });
        beats(c, 1.2, 0.9, 2, () => fan(state, 'ink', c.e.x, c.e.y, angleToHer(c), 5, 1.1, 80));
        return b.time >= 3.9;
      },
    },
    /** A whirlpool pulls her in while five arms of drops turn. */
    whirlpool: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        const { player } = state;
        if (cue(c, 0)) state.events.push({ type: 'bossRoar' });
        b.pull = b.time > 0.7 && b.time < 4.2 ? 1 : 0;
        if (b.pull && c.d > e.radius + 8) b.pullBy = T.WHIRL_PULL;
        beats(c, 0.8, 0.2, 17, (i) => ring(state, 'drop', e.x, e.y, b.level === 2 ? 6 : 5, 58, i * 0.17 * b.side));
        if (cue(c, 4.3)) wave(state, 'tentacle', e.x, e.y, 170);
        if (b.time < 5) return false;
        b.pull = 0;
        look(e, player.x - e.x, player.y - e.y);
        return true;
      },
    },
    /** Bubbles that follow her for a while. She outruns them. */
    bubbles: {
      phase: 2,
      run: (c) => {
        const { state, e, b } = c;
        beats(c, 0.4, 0.45, 7, (i) => shoot(state, 'bubble', e.x, e.y, angleToHer(c) + (i % 2 === 0 ? 1.1 : -1.1), 56, { homing: 1.3, life: 5, radius: 6 }));
        beats(c, 1.6, 1.2, 2, () => beam(state, 'tentacle', e.x, e.y, angleToHer(c), 170, 22, 0.8, 0.25, { owned: true }));
        return b.time >= 4.2;
      },
    },
  },
};

// ---------------------------------------------------------------------------
// Road Rage, the monster truck of the suburb: it drifts, rams, and burns rubber.
// ---------------------------------------------------------------------------

/** Drives on past a point beside her, so that it drifts round her. */
function drift(c: Turn, speed: number, rate: number): void {
  const { player } = c.state;
  const a = Math.atan2(c.e.y - player.y, c.e.x - player.x) + 0.9 * c.b.side;
  fly(c, player.x + Math.cos(a) * 86, player.y + Math.sin(a) * 86 * FLAT, speed, rate);
  breakObstaclesIn(c.state, c.e.x, c.e.y, c.e.radius + 2, true);
}

const truck: BossScript = {
  move: (c) => drift(c, 125, 2.8),
  attacks: {
    /** It revs, rams, and brakes in a shower of sparks. */
    ram: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        const { i, t } = part(b, 1.8);
        if (i > (b.level === 2 ? 2 : 1)) return true;
        if (cue(c, i * 1.8)) {
          aimRun(c, 240, 0.8, e.radius * 2);
          b.angle = Math.atan2(b.dirY, b.dirX);
        }
        if (t >= 0.8 && t < 1.45) rush(c, 350, T.BOSS_HEAVY_DAMAGE * 1.2);
        if (cue(c, i * 1.8 + 1.46)) fan(state, 'spark', e.x, e.y, angleToHer(c), 11, 2.4, 100, { speedUp: -25, life: 2.6 });
        return false;
      },
    },
    /** Tires roll out in curves, two to each side. */
    tires: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        drift(c, 90, 2.4);
        beats(c, 0.4, 0.7, 4, () => {
          const a = angleToHer(c);
          for (const [off, turn] of [[0.9, -0.75], [-0.9, 0.75], [0.35, -0.25], [-0.35, 0.25]] as const) {
            shoot(state, 'tire', e.x, e.y, a + off, 95, { turn, radius: 6, damage: T.BULLET_DAMAGE * 1.4, life: 3 });
          }
        });
        return b.time >= 3.4;
      },
    },
    /** Donuts: it spins on the spot, sparks fly in two arms, and the rubber burns in a ring. */
    donuts: {
      phase: 1,
      run: (c) => {
        const { state, e, b } = c;
        if (cue(c, 0)) state.events.push({ type: 'bossRoar' });
        if (b.time > 0.5) b.angle += 9 * b.side * c.dt;
        look(e, Math.cos(b.angle), Math.sin(b.angle));
        beats(c, 0.6, 0.09, 34, (i) => {
          for (const half of [0, Math.PI]) shoot(state, 'spark', e.x, e.y, half + i * 0.27 * b.side, 74);
        });
        beats(c, 0.7, 0.25, 10, (i) => {
          const a = (i / 10) * TAU;
          puddle(state, 'fire', e.x + Math.cos(a) * 44, e.y + Math.sin(a) * 44, 10, 4, 0.6);
        });
        return b.time >= 4;
      },
    },
    /** High beams sweep while it leaves a burning trail. */
    highBeams: {
      phase: 2,
      run: (c) => {
        const { state, e, b } = c;
        if (cue(c, 0)) {
          const a = angleToHer(c);
          for (const side of [-1, 1]) beam(state, 'light', e.x, e.y, a + side * 1.1, 200, 12, 0.9, 3.6, { spin: -side * 0.42, owned: true, damage: T.BOSS_BEAM_DAMAGE });
        }
        drift(c, 60, 2);
        beats(c, 0.5, 0.3, 13, () => puddle(state, 'fire', e.x - e.facingX * 24, e.y - e.facingY * 24, 11, 3.5, 0.5));
        beats(c, 1.6, 0.8, 3, () => fan(state, 'spark', e.x, e.y, angleToHer(c), 5, 0.9, 92));
        return b.time >= 4.9;
      },
    },
  },
};

export const BOSS_SCRIPTS: Record<BossKind, BossScript> = { stag, clock, dragon, kraken, truck };
