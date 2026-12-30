// @vitest-environment node
import { BIOMES, LEVEL_SIZE, createGame, idleInput, levelOf, obstaclesNear, onSnow, snowPatchesNear, step, tuning } from '../../game';
import type { Biome, GameState, Obstacle, ObstacleKind, Shot, Snowman } from '../../game';
import { maybeDropTreat } from '../../game/chests';
import { partDistance, wrapDistance } from '../../game/levels/level';
import { separate } from '../../game/separation';
import { enterPortal } from '../../game/stages';
import { breakObstacle, freeSpot, pushOut, walkEnemy } from '../../game/terrain';

const DT = 1 / 60;
const idle = idleInput();
const HUGE = 1e7;

/** A run with no spawns and no chests, and with the clear start moved far away so that the layout is whole. */
function field(biome: Biome = 'forest'): GameState {
  const s = createGame(1);
  s.biome = biome;
  s.spawnBudget = -1e9;
  s.chests.length = 0;
  s.chestTimer = Infinity;
  s.clearX = HUGE;
  s.clearY = HUGE;
  return s;
}

/** The obstacle of the kind that stands farthest from every other obstacle and every part of the level. */
function lone(s: GameState, kind: ObstacleKind): Obstacle {
  const level = levelOf(s);
  let best: Obstacle | null = null;
  let bestGap = -1;
  for (const c of level.obstacles) {
    if (c.kind !== kind) continue;
    let gap = Infinity;
    for (const d of level.obstacles) if (d !== c) gap = Math.min(gap, wrapDistance(c.x, c.y, d.x, d.y));
    for (const p of level.parts) gap = Math.min(gap, partDistance(p, c.x, c.y));
    if (gap > bestGap) {
      bestGap = gap;
      best = c;
    }
  }
  if (!best) throw new Error('no obstacle of kind ' + kind);
  return best;
}

function put(s: GameState, x: number, y: number): void {
  s.player.x = x;
  s.player.y = y;
}

function addEnemy(s: GameState, kind: Snowman['kind'], x: number, y: number): Snowman {
  const e: Snowman = {
    id: s.nextId++,
    kind,
    x,
    y,
    radius: kind === 'form' ? tuning.FORM_RADIUS : tuning.SNOWMAN_RADIUS,
    health: 1e9,
    maxHealth: 1e9,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 100,
  };
  s.enemies.push(e);
  return e;
}

function run(s: GameState, steps: number, input = idle): void {
  for (let i = 0; i < steps; i++) step(s, input, DT);
}

describe('level terrain', () => {
  it('shows an obstacle at the copy nearest the point, across the edge of the tile', () => {
    const s = field();
    const o = levelOf(s).obstacles.find((c) => c.x < 100)!;
    const near = obstaclesNear(s, o.x + LEVEL_SIZE - 5, o.y, 20).find((c) => c.id === o.id)!;
    expect(near.x).toBeCloseTo(o.x + LEVEL_SIZE, 6);
    expect(near.y).toBeCloseTo(o.y, 6);
    expect(near.look).toBe(o.look);
    // Far from her start, in any direction, the level goes on.
    const far = obstaclesNear(s, -3 * LEVEL_SIZE + o.x, 2 * LEVEL_SIZE + o.y, 5).find((c) => c.id === o.id)!;
    expect(far.x).toBeCloseTo(-3 * LEVEL_SIZE + o.x, 6);
    expect(far.y).toBeCloseTo(2 * LEVEL_SIZE + o.y, 6);
  });

  it('breaks a branch in every copy, and a new stage brings it back', () => {
    const s = field();
    const o = lone(s, 'branch');
    breakObstacle(s, o);
    for (const k of [-1, 0, 2]) {
      expect(obstaclesNear(s, o.x + k * LEVEL_SIZE, o.y, 5).map((c) => c.id)).not.toContain(o.id);
    }
    s.wear['x'] = { hits: 1, touch: 0 };
    put(s, 50, 60);
    s.portal = { id: 900, x: 50, y: 60, radius: tuning.PORTAL_RADIUS };
    run(s, 1);
    const lake = levelOf(s);
    expect(s.stage).toBe(1);
    expect(s.broken).toEqual([]);
    expect(s.wear).toEqual({});
    expect([s.player.x, s.player.y]).toEqual([lake.arrive.x, lake.arrive.y]);
    expect(obstaclesNear(field(), o.x, o.y, 5).map((c) => c.id)).toContain(o.id);
  });

  it('gives grip on the snow of the lake and on no other ground', () => {
    const s = field('lake');
    const patch = levelOf(s).snowPatches[0]!;
    expect(onSnow(s, patch.x, patch.y)).toBe(true);
    // The same patch one tile over.
    expect(onSnow(s, patch.x - 4 * LEVEL_SIZE, patch.y + LEVEL_SIZE)).toBe(true);
    expect(snowPatchesNear('lake', patch.x + LEVEL_SIZE, patch.y, 5).some((p) => p.x === patch.x + LEVEL_SIZE)).toBe(true);
    let bare = 0;
    for (let x = 5; x < LEVEL_SIZE; x += 20) if (!onSnow(s, x, 5)) bare++;
    expect(bare).toBeGreaterThan(0);
    expect(snowPatchesNear('forest', 0, 0, 500)).toEqual([]);
    expect(onSnow(field('forest'), 5, 5)).toBe(true);
  });
});

describe('obstacles', () => {
  it('blocks her walk and lets her slide along a base', () => {
    for (const kind of ['tall', 'low'] as const) {
      const s = field();
      const o = lone(s, kind);
      put(s, o.x - 40, o.y + 3);
      const reach = o.radius + s.player.radius;
      for (let i = 0; i < 90; i++) {
        step(s, { ...idle, moveX: 1 }, DT);
        expect(Math.hypot(s.player.x - o.x, s.player.y - o.y)).toBeGreaterThanOrEqual(reach - 0.01);
      }
      expect(Math.abs(s.player.y - o.y)).toBeGreaterThan(5);
    }
  });

  it('blocks every enemy except a claim form', () => {
    const s = field();
    const o = lone(s, 'low');
    put(s, o.x + 60, o.y);
    const snowman = addEnemy(s, 'snowman', o.x - 5, o.y + 2);
    const form = addEnemy(s, 'form', o.x - 40, o.y);
    run(s, 1);
    expect(Math.hypot(snowman.x - o.x, snowman.y - o.y)).toBeGreaterThanOrEqual(o.radius + snowman.radius - 0.05);
    for (let i = 0; i < 90; i++) step(s, idle, DT);
    expect(form.x).toBeGreaterThan(o.x);
  });

  it('stops a snowball at a tall or low solid', () => {
    for (const kind of ['tall', 'low'] as const) {
      const s = field();
      const o = lone(s, kind);
      put(s, o.x - 40, o.y);
      const behind = addEnemy(s, 'snowman', o.x + 30, o.y);
      behind.health = 100;
      s.snowballs.push({ id: s.nextId++, x: o.x - 30, y: o.y, radius: tuning.SNOWBALL_RADIUS, vx: tuning.SNOWBALL_SPEED, vy: 0, damage: 1, pierce: 0, life: tuning.SNOWBALL_LIFETIME, hitIds: [] });
      run(s, 40);
      expect(behind.health).toBe(100);
      expect(s.snowballs.every((b) => b.x < o.x)).toBe(true);
    }
  });

  it('stops the shots of an elf at a tall or low solid, so that she can take cover', () => {
    const s = field();
    const o = lone(s, 'tall');
    put(s, o.x + 25, o.y);
    const shot: Shot = {
      id: 500,
      kind: 'ornament',
      x: o.x - 30,
      y: o.y,
      radius: tuning.SHOT_RADIUS,
      vx: tuning.SHOT_SPEED,
      vy: 0,
      damage: 5,
      life: 5,
    };
    s.shots.push(shot);
    run(s, 90);
    expect(s.player.health).toBe(s.player.maxHealth);
    expect(s.shots).toHaveLength(0);
  });

  it('stops a dash at a tall solid and at a low solid', () => {
    for (const kind of ['tall', 'low'] as const) {
      const s = field();
      const o = lone(s, kind);
      put(s, o.x - 25, o.y);
      s.player.facingX = 1;
      s.player.facingY = 0;
      run(s, 12, { ...idle, dash: true });
      expect(s.player.x).toBeLessThanOrEqual(o.x - o.radius - s.player.radius + 0.01);
      expect(s.player.x).toBeGreaterThan(o.x - 25);
      expect(s.player.dashTimer).toBe(0);
    }
  });

  it('slides an enemy that walks at the centre of a base round it within 2 seconds, and a large boulder within 6', () => {
    for (const kind of ['tall', 'low', 'branch', 'giant'] as const) {
      const s = field();
      const o = kind === 'giant' ? levelOf(s).obstacles.find((b) => b.boulder === kind)! : lone(s, kind);
      s.broken = levelOf(s).obstacles.filter((b) => b !== o).map((b) => b.id);
      put(s, o.x + 60, o.y);
      const e = addEnemy(s, 'snowman', o.x - o.radius - tuning.SNOWMAN_RADIUS - 0.1, o.y);
      run(s, o.radius > tuning.LOW_RADIUS ? 360 : 120);
      expect(e.x).toBeGreaterThan(o.x);
    }
  });

  it('gives each kind of boulder a base of its own, which stops her walk', () => {
    const s = field();
    for (const [kind, { radius }] of Object.entries(tuning.BOULDERS)) {
      const o = levelOf(s).obstacles.find((b) => b.boulder === kind);
      if (!o) continue;
      expect(o.radius).toBe(radius);
      s.broken = levelOf(s).obstacles.filter((b) => b !== o).map((b) => b.id);
      put(s, o.x, o.y + radius + 30);
      run(s, 60, { ...idle, moveY: -1 });
      expect(s.player.y).toBeGreaterThanOrEqual(o.y);
      expect(Math.hypot(s.player.x - o.x, s.player.y - o.y)).toBeGreaterThanOrEqual(radius + s.player.radius - 0.05);
    }
  });

  it('never puts a treat or a chest where a large boulder hides it', () => {
    const s = field();
    const o = levelOf(s).obstacles.find((b) => b.boulder === 'giant')!;
    const spot = freeSpot(s, o.x, o.y - 40, tuning.CHEST_RADIUS);
    expect(spot.y > o.y || spot.y < o.y - tuning.BOULDERS.giant.height || Math.abs(spot.x - o.x) > o.radius).toBe(true);
  });

  it('brings a snowman out of an inner corner of two parts that touch', () => {
    // Snowman and her, on two sides of a home with a fence, a pavilion with a gallery, and the crown gate.
    const cases: [Biome, number, number, number, number][] = [
      ['suburb', 212, 1030, 200, 1060],
      ['suburb', 690, 930, 690, 960],
      ['dresden', 119, 410, 165, 468],
      ['dresden', 230, 410, 270, 470],
    ];
    for (const [biome, x, y, herX, herY] of cases) {
      const s = field(biome);
      put(s, herX, herY);
      s.player.health = s.player.maxHealth = 1e9;
      const e = addEnemy(s, 'snowman', x, y);
      let near = Infinity;
      for (let i = 0; i < 14 * 60; i++) {
        walkEnemy(s, e, ((herX - e.x) / Math.hypot(herX - e.x, herY - e.y)) * 0.5, ((herY - e.y) / Math.hypot(herX - e.x, herY - e.y)) * 0.5, DT);
        s.time += DT;
        near = Math.min(near, Math.hypot(herX - e.x, herY - e.y));
        if (near < 14) break;
      }
      expect(near, `${biome} at ${x}, ${y}`).toBeLessThan(14);
    }
  });

  it('keeps the push-apart pass from leaving an enemy inside a base', () => {
    const s = field();
    const o = lone(s, 'tall');
    put(s, o.x - 200, o.y);
    for (let i = 0; i < 12; i++) {
      addEnemy(s, 'snowman', o.x + (i % 4) * 3, o.y + Math.floor(i / 4) * 3);
    }
    separate(s);
    for (const e of s.enemies) {
      expect(Math.hypot(e.x - o.x, e.y - o.y)).toBeGreaterThanOrEqual(o.radius + e.radius - 0.05);
    }
  });

  it('throws at the nearest enemy that she has a clear throw at: a solid on the line blocks, a branch does not', () => {
    const s = field();
    const o = lone(s, 'tall');
    put(s, o.x - 30, o.y);
    addEnemy(s, 'snowman', o.x + 30, o.y);
    run(s, 3);
    expect(s.snowballs).toHaveLength(0);
    expect(s.fireTimer).toBe(0);

    const t = field();
    const b = lone(t, 'branch');
    put(t, b.x - 30, b.y);
    addEnemy(t, 'snowman', b.x + 30, b.y);
    run(t, 1);
    expect(t.snowballs).toHaveLength(1);
  });

  it('breaks a tall solid and hurts the enemy when a strong push moves it in; a low solid or a weak push only stops it', () => {
    const cases = [
      { kind: 'tall', charge: 1, broken: true, hurt: true },
      { kind: 'low', charge: 1, broken: false, hurt: false },
      { kind: 'tall', charge: 0.5, broken: false, hurt: false },
    ] as const;
    for (const c of cases) {
      const s = field();
      const o = lone(s, c.kind);
      put(s, o.x - 30, o.y);
      s.player.curled = true;
      s.player.curlCharge = c.charge;
      const e = addEnemy(s, 'snowman', o.x - 17, o.y);
      e.health = e.maxHealth = 1000;
      step(s, idle, DT);
      expect(s.broken.includes(o.id)).toBe(c.broken);
      expect(e.health < 1000).toBe(c.hurt);
      if (c.hurt) expect(e.health).toBe(1000 - 2 * s.stats.damage);
      expect(Math.hypot(e.x - o.x, e.y - o.y)).toBeGreaterThanOrEqual(o.radius + e.radius - 0.05);
    }
  });

  it('keeps a chest, a portal, and a treat clear of every obstacle and of the drawing of a tall solid', () => {
    const s = field();
    const o = lone(s, 'tall');
    for (let i = 0; i < 40; i++) maybeDropTreat(s, o.x, o.y - 10, 10);
    expect(s.treats.length).toBeGreaterThan(0);
    for (const t of s.treats) {
      expect(Math.hypot(t.x - o.x, t.y - o.y)).toBeGreaterThanOrEqual(o.radius + t.radius + 2);
      const inBox = Math.abs(t.x - o.x) < 8 && t.y > o.y - 26 && t.y < o.y + o.radius;
      expect(inBox).toBe(false);
    }
  });
});

describe('branches', () => {
  it('blocks her walk and every enemy except a claim form', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x - 30, o.y + 1);
    const reach = o.radius + s.player.radius;
    for (let i = 0; i < 40; i++) {
      step(s, { ...idle, moveX: 1 }, DT);
      expect(Math.hypot(s.player.x - o.x, s.player.y - o.y)).toBeGreaterThanOrEqual(reach - 0.01);
    }
    const t = field();
    const p = lone(t, 'branch');
    put(t, p.x + 60, p.y);
    const e = addEnemy(t, 'snowman', p.x - 5, p.y + 1);
    const form = addEnemy(t, 'form', p.x - 40, p.y);
    run(t, 1);
    expect(Math.hypot(e.x - p.x, e.y - p.y)).toBeGreaterThanOrEqual(p.radius + e.radius - 0.05);
    run(t, 90);
    expect(form.x).toBeGreaterThan(p.x);
  });

  it('stops a snowball that cannot pierce, and breaks the branch on the third such hit', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x - 40, o.y);
    // She throws at the snowman behind the branch.
    addEnemy(s, 'snowman', o.x + 45, o.y);
    for (let shot = 1; shot <= 3; shot++) {
      s.fireTimer = 0;
      s.snowballs.length = 0;
      run(s, 1);
      s.fireTimer = 100;
      run(s, 20);
      expect(s.broken.includes(o.id)).toBe(shot === 3);
      expect(s.snowballs.every((b) => b.x < o.x || shot === 3)).toBe(true);
    }
  });

  it('lets a snowball that can pierce break the branch at once and fly on with its pierce', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x - 40, o.y);
    s.stats.pierce = 2;
    addEnemy(s, 'snowman', o.x + 45, o.y);
    run(s, 1);
    run(s, 20);
    expect(s.broken).toContain(o.id);
    expect(s.snowballs).toHaveLength(1);
    expect(s.snowballs[0]!.pierce).toBe(2);
    expect(s.snowballs[0]!.x).toBeGreaterThan(o.x);
  });

  it('breaks after enemies have touched it for 2 seconds in all', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x + 60, o.y);
    const e = addEnemy(s, 'snowman', 0, 0);
    for (let i = 0; i < 19; i++) {
      e.x = o.x - o.radius - e.radius;
      e.y = o.y;
      walkEnemy(s, e, 1, 0, 0.1);
    }
    expect(s.broken).not.toContain(o.id);
    for (let i = 0; i < 3; i++) {
      e.x = o.x - o.radius - e.radius;
      e.y = o.y;
      walkEnemy(s, e, 1, 0, 0.1);
    }
    expect(s.broken).toContain(o.id);
  });

  it('does not wear a branch that an enemy walks past at 3 units', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x + 200, o.y + 200);
    const e = addEnemy(s, 'snowman', 0, 0);
    for (let i = 0; i < 40; i++) {
      e.x = o.x - 20;
      e.y = o.y + o.radius + e.radius + 3;
      walkEnemy(s, e, 1, 0, 0.1);
    }
    expect(s.broken).not.toContain(o.id);
    expect(s.wear[o.id]?.touch ?? 0).toBe(0);
  });
});

test.each(BIOMES)('%s: a body that touches an obstacle or a solid part is always pushed out', (biome) => {
  const s = field(biome);
  const level = levelOf(s);
  const missed: string[] = [];
  for (const radius of [tuning.SNOWMAN_RADIUS, 8]) {
    // Just inside the reach, on all sides, where the map of what is near could leave out a cell.
    for (const o of level.obstacles) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const away = o.radius + radius - 0.01;
        if (!pushOut(s, { x: o.x + Math.cos(a) * away, y: o.y + Math.sin(a) * away }, radius, true)) missed.push(o.id);
      }
    }
    for (const p of level.parts) {
      if (!p.solid) continue;
      const [w, h] = [p.halfW + radius - 0.01, p.halfH + radius - 0.01];
      for (const [dx, dy] of [[w, 0], [-w, 0], [0, h], [0, -h]] as const) {
        if (!pushOut(s, { x: p.x + dx, y: p.y + dy }, radius, true)) missed.push(`${p.kind} ${p.x} ${p.y}`);
      }
    }
  }
  expect(missed).toEqual([]);
});

test('an obstacle that breaks after a portal is gone, also when as many broke in the stage before', () => {
  const s = field('forest');
  const before = lone(s, 'branch');
  breakObstacle(s, before);
  expect(obstaclesNear(s, before.x, before.y, 1)).toEqual([]);
  s.portal = { id: s.nextId++, x: s.player.x, y: s.player.y, radius: 20 };
  enterPortal(s);
  const o = levelOf(s).obstacles[0]!;
  breakObstacle(s, o);
  expect(obstaclesNear(s, o.x, o.y, 1).map((n) => n.id)).not.toContain(o.id);
});
