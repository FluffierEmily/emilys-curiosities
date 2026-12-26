// @vitest-environment node
import { createGame, idleInput, levelOf, obstaclesNear, onSnow, snowPatchesNear, step, tuning } from '../../game';
import type { Biome, GameState, Input, Obstacle, ObstacleKind, Snowman } from '../../game';

const DT = 1 / 60;
const HUGE = 1e7;

/** A run with no spawns, no chests, no random gusts, and the layout whole. */
function field(biome: Biome = 'forest'): GameState {
  const s = createGame(1);
  s.biome = biome;
  // The hail tests aim at the origin.
  s.player.x = 0;
  s.player.y = 0;
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.clearX = HUGE;
  s.clearY = HUGE;
  s.attackTimers.hail = 1e9;
  s.attackTimers.clock = 1e9;
  s.fireTimer = 1e9;
  return s;
}

function run(s: GameState, seconds: number, input: Partial<Input> = {}, dt = DT): void {
  const full = { ...idleInput(), ...input };
  for (let i = 0, n = Math.round(seconds / dt); i < n; i++) step(s, full, dt);
}

function gust(s: GameState, x: number, y: number, radius: number, warn = 0, life = 6): void {
  s.zones.push({ id: s.nextId++, kind: 'hail', x, y, radius, warn, life });
}

function hailZones(s: GameState) {
  return s.zones.filter((z) => z.kind === 'hail');
}

function enemyAt(s: GameState, x: number, y: number, health: number): Snowman {
  const e: Snowman = {
    id: s.nextId++, kind: 'snowman', x, y, radius: tuning.SNOWMAN_RADIUS, health,
    maxHealth: health, facingX: 0, facingY: 0, hitTimer: 0, throwTimer: 0,
  };
  s.enemies.push(e);
  return e;
}

describe('hail', () => {
  it('is a shadow for 3 seconds that does nothing, then a gust that takes health every second', () => {
    const s = field();
    gust(s, 0, 0, 20, 3);
    run(s, 2.9);
    expect(s.player.health).toBe(s.player.maxHealth);
    run(s, 1);
    expect(s.player.maxHealth - s.player.health).toBeGreaterThan(0.85 * tuning.HAIL_DPS);
    expect(s.player.maxHealth - s.player.health).toBeLessThan(0.95 * tuning.HAIL_DPS);
  });

  it('takes the same from an enemy inside, and a defeat counts for her', () => {
    const s = field();
    s.player.x = 300;
    gust(s, 0, 0, 30);
    const e = enemyAt(s, 0, 0, 1);
    run(s, 0.1);
    expect(e.health).toBeCloseTo(1 - 0.1 * tuning.HAIL_DPS, 1);
    run(s, 0.4);
    expect(s.defeated).toBe(1);
    expect(s.enemies).toHaveLength(0);
  });

  it('is cut by the curl as contact damage is', () => {
    const s = field();
    gust(s, 0, 0, 20);
    run(s, 1, { curl: true });
    expect(s.player.maxHealth - s.player.health).toBeCloseTo(tuning.HAIL_DPS * tuning.CURL_DAMAGE_TAKEN, 0);
  });

  it('hurts her once when gusts overlap', () => {
    const s = field();
    gust(s, 0, 0, 20);
    gust(s, 5, 0, 20);
    run(s, 1);
    expect(s.player.maxHealth - s.player.health).toBeCloseTo(tuning.HAIL_DPS, 0);
  });

  it('breaks a branch inside when the gust starts, not during the shadow', () => {
    const s = field();
    const b = obstaclesNear(s, 0, 0, 3000).find((o: Obstacle) => o.kind === 'branch')!;
    s.player.x = b.x + 400;
    s.player.y = b.y;
    gust(s, b.x, b.y, 10, 1);
    run(s, 0.5);
    expect(s.broken).not.toContain(b.id);
    run(s, 0.6);
    expect(s.broken).toContain(b.id);
  });

  it('lands a shadow in the forest and the lake, and not elsewhere', () => {
    for (const biome of ['forest', 'lake', 'dresden', 'suburb'] as Biome[]) {
      const s = field(biome);
      s.attackTimers.hail = 0.001;
      run(s, DT, {});
      const z = hailZones(s);
      if (biome === 'dresden' || biome === 'suburb') {
        expect(z).toHaveLength(0);
        continue;
      }
      expect(z).toHaveLength(1);
      expect(z[0]!.warn).toBeGreaterThan(2.9);
      expect(z[0]!.radius).toBeGreaterThanOrEqual(10);
      expect(z[0]!.radius).toBeLessThanOrEqual(30);
      expect(s.attackTimers.hail).toBeCloseTo(4, 1);
    }
  });

  it('lands every whole circle inside the view, upright or on its side', () => {
    for (const [viewHalfW, viewHalfH] of [[90, 195], [195, 90]] as const) {
      const s = field();
      for (let i = 0; i < 500; i++) {
        s.zones.length = 0;
        s.attackTimers.hail = 0.001;
        run(s, DT, { viewHalfW, viewHalfH });
        const z = hailZones(s)[0]!;
        expect(Math.abs(z.x - s.player.x) + z.radius).toBeLessThanOrEqual(viewHalfW + 1e-9);
        expect(Math.abs(z.y - s.player.y) + z.radius).toBeLessThanOrEqual(viewHalfH + 1e-9);
      }
    }
  });

  it('waits 3 seconds for the next gust halfway down to the 2 second mark', () => {
    const s = field();
    s.stageTime = 76.5;
    s.attackTimers.hail = 0.001;
    run(s, DT);
    expect(s.attackTimers.hail).toBeCloseTo(3, 1);
  });

  it('hunts from 85% of the stage: one shadow on her, the next where she stands then', () => {
    const s = field();
    s.stageTime = 153;
    s.player.x = 40;
    s.player.y = 30;
    run(s, DT);
    expect(hailZones(s)).toHaveLength(1);
    const first = hailZones(s)[0]!;
    expect([first.x, first.y, first.radius]).toEqual([40, 30, 20]);
    first.warn = 0;
    first.life = 0.01;
    s.player.x = 500;
    run(s, 2 * DT);
    const next = hailZones(s);
    expect(next).toHaveLength(1);
    expect([next[0]!.x, next[0]!.y]).toEqual([500, 30]);
    // The random gusts go on beside the hunt.
    s.attackTimers.hail = 0.001;
    run(s, DT);
    expect(hailZones(s)).toHaveLength(2);
  });

  it('is gone when the portal opens, and none starts', () => {
    const s = field();
    s.stageTime = tuning.STAGE_DURATION - 0.01;
    gust(s, 0, 0, 20, 3);
    run(s, 0.05);
    expect(s.portal).not.toBeNull();
    expect(hailZones(s)).toHaveLength(0);
    s.attackTimers.hail = 0;
    run(s, 0.05);
    expect(hailZones(s)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Ice
// ---------------------------------------------------------------------------

interface March {
  snow: number | null;
  hit: { o: Obstacle; at: number } | null;
}

/** What lies along +x from a point, sampled every 2 units, at each sideways offset. */
function march(s: GameState, x: number, y: number, len: number, offsets = [0]): March {
  const out: March = { snow: null, hit: null };
  for (let t = 0; t <= len; t += 2) {
    for (const off of offsets) {
      const px = x + t;
      const py = y + off;
      if (out.snow === null && onSnow(s, px, py)) out.snow = t;
      if (out.hit === null) {
        for (const o of obstaclesNear(s, px, py, 16)) {
          if (Math.hypot(o.x - px, o.y - py) <= o.radius + tuning.PLAYER_RADIUS) {
            out.hit = { o, at: t };
            break;
          }
        }
      }
    }
  }
  return out;
}

const found = new Map<string, { x: number; y: number }>();

/** A point on ice from which the march along +x answers `ok`. Memoised: the layout is fixed. */
function findStart(key: string, ok: (m: March) => boolean, len: number, offsets = [0]) {
  const known = found.get(key);
  if (known) return known;
  const s = field('lake');
  // A start 30 to 60 units left of an obstacle of the level, then a search on rings round the origin.
  for (const o of levelOf(s).obstacles) {
    for (const d of [30, 45, 60]) {
      const x = o.x - d;
      if (onSnow(s, x, o.y) || obstaclesNear(s, x, o.y, 20).length > 0) continue;
      if (ok(march(s, x, o.y, len, offsets))) {
        found.set(key, { x, y: o.y });
        return { x, y: o.y };
      }
    }
  }
  for (let ring = 0; ring < 150; ring++) {
    for (let k = 0; k < 8 * Math.max(1, ring); k++) {
      const a = (k / (8 * Math.max(1, ring))) * Math.PI * 2;
      const x = Math.cos(a) * ring * 15;
      const y = Math.sin(a) * ring * 15;
      if (onSnow(s, x, y) || obstaclesNear(s, x, y, 20).length > 0) continue;
      if (ok(march(s, x, y, len, offsets))) {
        found.set(key, { x, y });
        return { x, y };
      }
    }
  }
  throw new Error('no start for ' + key);
}

const open = (m: March) => m.snow === null && m.hit === null;
const wide = [-40, 0, 40];

function onIce(key = 'open'): GameState {
  const p = findStart(key, open, 140, wide);
  const s = field('lake');
  s.player.x = p.x;
  s.player.y = p.y;
  s.player.facingX = 1;
  s.player.facingY = 0;
  return s;
}

describe('ice', () => {
  it('speeds her up to full speed in 0.6 seconds', () => {
    const s = onIce();
    run(s, 0.3, { moveX: 1 });
    expect(s.player.vx).toBeCloseTo(s.stats.moveSpeed / 2, 0);
    run(s, 0.3, { moveX: 1 });
    expect(s.player.vx).toBeCloseTo(s.stats.moveSpeed, 0);
  });

  it('stops her in 0.9 seconds with no input', () => {
    const s = onIce();
    s.player.vx = s.stats.moveSpeed;
    run(s, 0.45);
    expect(s.player.vx).toBeCloseTo(s.stats.moveSpeed / 2, 0);
    run(s, 0.46);
    expect(s.player.vx).toBe(0);
  });

  it('gives the same walk at any frame rate', () => {
    const at = (dt: number) => {
      const s = onIce();
      run(s, 0.4, { moveX: 1, moveY: 0.5 }, dt);
      run(s, 0.2, {}, dt);
      return [s.player.x, s.player.y, s.player.vx];
    };
    const a = at(1 / 60);
    for (const dt of [1 / 30, 1 / 120]) {
      at(dt).forEach((v, i) => expect(v).toBeCloseTo(a[i]!, 4));
    }
  });

  it('keeps the plain walk on a patch of snow and in every other biome', () => {
    const lake = field('lake');
    const patch = snowPatchesNear('lake', 0, 0, 400)[0]!;
    lake.player.x = patch.x;
    lake.player.y = patch.y;
    const forest = field('forest');
    for (const s of [lake, forest]) {
      const x0 = s.player.x;
      run(s, DT, { moveX: 1 });
      expect(s.player.x - x0).toBeCloseTo(s.stats.moveSpeed * DT, 6);
    }
    expect(forest.player.vx).toBe(0);
  });

  it('turns a dash into a slide that fades from 216 to her walking speed over 100 units, then walks on', () => {
    const s = onIce();
    const x0 = s.player.x;
    run(s, DT, { dash: true });
    expect(s.player.vx).toBeGreaterThan(210);
    expect(s.player.dashTimer).toBe(0);
    run(s, 1.1);
    const walk = s.stats.moveSpeed;
    // The slide takes (216 - walk) / 216 seconds at the mean of the two speeds. Then she walks.
    const time = (tuning.SLIDE_SPEED - walk) / tuning.SLIDE_SPEED;
    const slid = ((tuning.SLIDE_SPEED + walk) / 2) * time;
    expect(s.player.x - x0).toBeCloseTo(slid + walk * (1.1 + DT - time), 5);
    expect(s.player.slideTimer).toBe(0);
    expect(s.player.vx).toBeCloseTo(walk, 5);
  });

  it('turns the slide by at most 60 degrees a second', () => {
    const s = onIce();
    run(s, DT, { dash: true });
    run(s, 0.5, { moveY: 1 });
    const degrees = (Math.atan2(s.player.vy, s.player.vx) * 180) / Math.PI;
    expect(degrees).toBeGreaterThan(28);
    expect(degrees).toBeLessThan(32);
  });

  it('takes no damage in the first 0.15 seconds of a slide', () => {
    const s = onIce();
    gust(s, s.player.x, s.player.y, 1e4);
    run(s, DT, { dash: true });
    run(s, 0.14 - DT);
    expect(s.player.health).toBe(s.player.maxHealth);
    run(s, 0.03);
    expect(s.player.health).toBeLessThan(s.player.maxHealth);
  });

  it('counts the safe time inside a step: at 4/60 second she loses only the part after 0.15', () => {
    const s = onIce();
    gust(s, s.player.x, s.player.y, 1e4);
    run(s, 4 / 60, { dash: true }, 4 / 60);
    run(s, 4 / 60, {}, 4 / 60);
    expect(s.player.health).toBe(s.player.maxHealth);
    run(s, 4 / 60, {}, 4 / 60);
    expect(s.player.maxHealth - s.player.health).toBeCloseTo(tuning.HAIL_DPS * (0.2 - 0.15), 2);
  });

  it('keeps her protected 0.15 seconds from a slide that a solid stops, and no longer', () => {
    const s = field('lake');
    const o = obstaclesNear(s, 0, 0, 3000).find((c: Obstacle) => c.kind === 'tall')!;
    s.player.x = o.x - o.radius - s.player.radius - 3;
    s.player.y = o.y;
    s.player.facingX = 1;
    s.player.facingY = 0;
    s.player.health = s.player.maxHealth = 1e9;
    for (let i = 0; i < 3; i++) enemyAt(s, s.player.x, s.player.y, 1e9);
    run(s, DT, { dash: true });
    run(s, 0.1 - DT);
    expect(s.player.health).toBe(s.player.maxHealth);
    run(s, 0.1);
    expect(s.player.health).toBeLessThan(s.player.maxHealth);
  });

  it('ends at a patch of snow', () => {
    const p = findStart('snow', (m) => m.snow !== null && m.snow >= 30 && m.snow <= 80 && m.hit === null, 140);
    const s = field('lake');
    s.player.x = p.x;
    s.player.y = p.y;
    s.player.facingX = 1;
    s.player.facingY = 0;
    run(s, DT, { dash: true });
    for (let i = 0; i < 66 && s.player.slideTimer > 0; i++) run(s, DT);
    expect(s.player.slideTimer).toBe(0);
    expect(onSnow(s, s.player.x, s.player.y)).toBe(true);
    expect(s.player.x - p.x).toBeLessThan(80 + 4);
    // On the snow she walks on.
    const x = s.player.x;
    run(s, DT);
    expect(s.player.x - x).toBeCloseTo(s.stats.moveSpeed * DT, 5);
  });

  it('ends before a tall or low solid, and never inside its base', () => {
    for (const kind of ['tall', 'low'] as ObstacleKind[]) {
      const p = findStart(
        kind,
        (m) => m.snow === null && m.hit !== null && m.hit.o.kind === kind && m.hit.at >= 20 && m.hit.at <= 80,
        100,
      );
      const s = field('lake');
      s.player.x = p.x;
      s.player.y = p.y;
      s.player.facingX = 1;
      s.player.facingY = 0;
      const o = obstaclesNear(s, p.x + 40, p.y, 100).find((c) => c.kind === kind)!;
      run(s, DT, { dash: true });
      run(s, 1.1);
      expect(s.broken).not.toContain(o.id);
      expect(s.player.slideTimer).toBe(0);
      expect(Math.hypot(s.player.x - o.x, s.player.y - o.y)).toBeGreaterThanOrEqual(o.radius + s.player.radius - 1e-3);
    }
  });

  it('lets the curl stop her input: she slows as with no input and does not turn', () => {
    const s = onIce();
    s.player.vx = s.stats.moveSpeed;
    run(s, 0.45, { curl: true, moveY: 1 });
    expect(s.player.vx).toBeCloseTo(s.stats.moveSpeed / 2, 0);
    expect(s.player.vy).toBe(0);
  });

  it('sets her speed and slide to 0 when she leaves the lake by the portal', () => {
    const s = onIce();
    s.stage = 1;
    s.player.vx = 30;
    s.player.vy = 10;
    s.player.slideTimer = 0.5;
    s.portal = { id: s.nextId++, x: s.player.x, y: s.player.y, radius: tuning.PORTAL_RADIUS };
    run(s, DT);
    expect(s.biome).toBe('dresden');
    expect([s.player.vx, s.player.vy, s.player.slideTimer]).toEqual([0, 0, 0]);
  });

  it('stays plain data', () => {
    const s = onIce();
    run(s, DT, { dash: true });
    expect(() => structuredClone(s)).not.toThrow();
  });

  it('keeps her protected 0.15 seconds from a dash that a tall solid stops, and no longer', () => {
    const s = field();
    const o = obstaclesNear(s, 0, 0, 3000).find((c: Obstacle) => c.kind === 'tall')!;
    s.player.x = o.x - o.radius - s.player.radius - 3;
    s.player.y = o.y;
    s.player.facingX = 1;
    s.player.facingY = 0;
    s.player.health = s.player.maxHealth = 1e9;
    for (let i = 0; i < 3; i++) enemyAt(s, s.player.x, s.player.y, 1e9);
    run(s, DT, { dash: true });
    run(s, 0.1 - DT);
    expect(s.player.health).toBe(s.player.maxHealth);
    run(s, 0.1);
    expect(s.player.health).toBeLessThan(s.player.maxHealth);
  });
});

describe('the safe time of a dash', () => {
  it('dodges a single hit for 0.15 seconds also at a step of 0.1 second', () => {
    const s = field();
    step(s, { ...idleInput(), moveX: 1, dash: true }, 0.1);
    // Half of the second step is safe: 0.15 - 0.1 leaves 0.05 of its 0.1 seconds.
    s.zones.push({ id: s.nextId++, kind: 'nail', x: s.player.x, y: s.player.y, radius: 60, warn: 0, life: 5 });
    step(s, idleInput(), 0.1);
    expect(s.player.health).toBe(s.player.maxHealth);
    step(s, idleInput(), 0.1);
    expect(s.player.health).toBeLessThan(s.player.maxHealth);
  });
});
