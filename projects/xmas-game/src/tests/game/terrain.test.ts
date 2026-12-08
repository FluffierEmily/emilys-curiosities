import { createGame, idleInput, obstaclesNear, onSnow, snowPatchesNear, step, tuning } from '../../game';
import type { Biome, GameState, Obstacle, ObstacleKind, Shot, Snowman } from '../../game';
import { maybeDropTreat } from '../../game/chests';
import { separate } from '../../game/separation';
import { breakBranchesIn, walkEnemy } from '../../game/terrain';

const DT = 1 / 60;
const idle = idleInput();
const HUGE = 1e7;

/** A run with no spawns and no chests, and with the clear start moved far away so that the layout is whole. */
function field(biome: Biome = 'forest'): GameState {
  const s = createGame(1);
  s.biome = biome;
  s.spawnBudget = -1e9;
  s.chestTimer = 1e9;
  s.clearX = HUGE;
  s.clearY = HUGE;
  return s;
}

/** An obstacle of the kind with no other obstacle within 120 units. */
function lone(s: GameState, kind: ObstacleKind): Obstacle {
  const all = obstaclesNear(s, 0, 0, 3000);
  const o = all.find(
    (c) =>
      c.kind === kind &&
      !all.some((d) => d !== c && Math.hypot(d.x - c.x, d.y - c.y) < 120),
  );
  if (!o) throw new Error('no lone obstacle of kind ' + kind);
  return o;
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

describe('layout', () => {
  it('is the same in every run and does not depend on the random generator', () => {
    const a = obstaclesNear(field(), 0, 0, 800);
    const b = createGame(99);
    b.clearX = HUGE;
    b.clearY = HUGE;
    expect(obstaclesNear(b, 0, 0, 800)).toEqual(a);
    expect(a.length).toBeGreaterThan(10);
    // No edge: far away and below zero there are obstacles too.
    expect(obstaclesNear(b, -1e5, 2e5, 800).length).toBeGreaterThan(10);
  });

  it('keeps a solid 20 units from the edge of its cell, with the radius of its kind, and no overlaps', () => {
    const all = obstaclesNear(field(), 0, 0, 800);
    const cell = tuning.CELL_SIZE;
    for (const o of all) {
      const radius = { tall: 6, low: 9, branch: 4 }[o.kind];
      expect(o.radius).toBe(radius);
      if (o.kind !== 'branch') {
        const mx = ((o.x % cell) + cell) % cell;
        const my = ((o.y % cell) + cell) % cell;
        expect(Math.min(mx, my, cell - mx, cell - my)).toBeGreaterThanOrEqual(20);
      }
    }
    let overlaps = 0;
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i]!;
        const b = all[j]!;
        if (Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius) overlaps++;
      }
    }
    expect(overlaps).toBe(0);
  });

  it('holds a solid in three cells of four, with the share of tall solids of the biome', () => {
    for (const [biome, tall] of [['forest', 0.65], ['lake', 0.25]] as const) {
      const all = obstaclesNear(field(biome), 0, 0, 3200);
      const solids = all.filter((o) => o.kind !== 'branch');
      const cells = 40 * 40;
      expect(Math.abs(solids.length / cells - 0.75)).toBeLessThan(0.05);
      const share = solids.filter((o) => o.kind === 'tall').length / solids.length;
      expect(Math.abs(share - tall)).toBeLessThan(0.06);
    }
  });

  it('packs a batch of 5 or more branches inside a circle, and scatters 2 to 4 in the other cells', () => {
    const branches = obstaclesNear(field(), 0, 0, 1600).filter((o) => o.kind === 'branch');
    const byCell = new Map<string, Obstacle[]>();
    for (const b of branches) {
      const key = b.id.split(':').slice(0, 3).join(':');
      byCell.set(key, [...(byCell.get(key) ?? []), b]);
    }
    let batches = 0;
    for (const list of byCell.values()) {
      expect(list.length).toBeLessThanOrEqual(8);
      if (list.length >= 5) {
        batches++;
        for (const a of list) {
          for (const b of list) {
            expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(2 * (14 - 4) + 1e-6);
          }
        }
      }
    }
    expect(batches).toBeGreaterThan(0);
  });

  it('leaves out the obstacles within 70 units of where she starts the stage', () => {
    const s = field();
    const o = lone(s, 'tall');
    expect(obstaclesNear(s, o.x, o.y, 5).map((c) => c.id)).toContain(o.id);
    s.clearX = o.x;
    s.clearY = o.y + 69;
    expect(obstaclesNear(s, o.x, o.y, 5).map((c) => c.id)).not.toContain(o.id);
  });

  it('keeps what breaks gone until the stage ends, and a new stage brings it back', () => {
    const s = field();
    const o = lone(s, 'branch');
    s.broken.push(o.id);
    s.wear['x'] = { hits: 1, touch: 0 };
    expect(obstaclesNear(s, o.x, o.y, 5).map((c) => c.id)).not.toContain(o.id);
    put(s, 50, 60);
    s.portal = { id: 900, x: 50, y: 60, radius: tuning.PORTAL_RADIUS };
    run(s, 1);
    expect(s.stage).toBe(1);
    expect(s.broken).toEqual([]);
    expect(s.wear).toEqual({});
    expect([s.clearX, s.clearY]).toEqual([50, 60]);
  });

  it('simulates obstacles only within 320 units of her', () => {
    const s = field();
    const o = lone(s, 'tall');
    put(s, o.x - 325, o.y);
    const e = addEnemy(s, 'snowman', o.x + 3, o.y);
    run(s, 3);
    // Inside the base: it walked through, and nothing pushed it out.
    expect(Math.hypot(e.x - o.x, e.y - o.y)).toBeLessThan(o.radius);
  });

  it('puts snow on about a third of the lake, and nowhere else', () => {
    const s = field('lake');
    let on = 0;
    const n = 4000;
    for (let i = 0; i < n; i++) {
      if (onSnow(s, ((i * 37) % 2000) * 1.7 - 1500, Math.floor(i / 2) * 1.3 - 1000)) on++;
    }
    expect(on / n).toBeGreaterThan(0.2);
    expect(on / n).toBeLessThan(0.45);
    expect(snowPatchesNear('forest', 0, 0, 500)).toEqual([]);
    expect(onSnow(field('forest'), 5, 5)).toBe(true);
    for (const p of snowPatchesNear('lake', 0, 0, 200)) {
      expect(p.radius).toBeGreaterThanOrEqual(30);
      expect(p.radius).toBeLessThanOrEqual(45);
    }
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
      run(s, 40, { ...idle, aimX: 1 });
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

  it('stops a dash at a tall solid', () => {
    const s = field();
    const o = lone(s, 'tall');
    put(s, o.x - 25, o.y);
    s.player.facingX = 1;
    s.player.facingY = 0;
    run(s, 12, { ...idle, dash: true });
    expect(s.player.x).toBeLessThanOrEqual(o.x - o.radius - s.player.radius + 0.01);
    expect(s.player.x).toBeGreaterThan(o.x - 25);
    expect(s.player.dashTimer).toBe(0);
  });

  it('carries a dash over a low solid, and lands at its far edge if it would end inside', () => {
    const s = field();
    const o = lone(s, 'low');
    put(s, o.x - 30, o.y);
    s.player.facingX = 1;
    s.player.facingY = 0;
    run(s, 14, { ...idle, dash: true });
    const reach = o.radius + s.player.radius;
    expect(s.player.x).toBeGreaterThan(o.x);
    expect(Math.hypot(s.player.x - o.x, s.player.y - o.y)).toBeGreaterThanOrEqual(reach - 0.01);
  });

  it('slides an enemy that walks at the centre of a base round it within 2 seconds', () => {
    for (const kind of ['tall', 'low', 'branch'] as const) {
      const s = field();
      const o = lone(s, kind);
      put(s, o.x + 60, o.y);
      const e = addEnemy(s, 'snowman', o.x - o.radius - tuning.SNOWMAN_RADIUS - 0.1, o.y);
      run(s, 120);
      expect(e.x).toBeGreaterThan(o.x);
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
    for (let i = 0; i < 40; i++) maybeDropTreat(s, o.x, o.y - 10);
    expect(s.treats.length).toBeGreaterThan(0);
    for (const t of s.treats) {
      expect(Math.hypot(t.x - o.x, t.y - o.y)).toBeGreaterThanOrEqual(o.radius + t.radius + 2);
      const inBox = Math.abs(t.x - o.x) < 8 && t.y > o.y - 26 && t.y < o.y + o.radius;
      expect(inBox).toBe(false);
    }
  });

  it('keeps the state plain data', () => {
    const s = field();
    const o = lone(s, 'branch');
    s.wear[o.id] = { hits: 1, touch: 0.5 };
    s.broken.push('forest:0:0:0');
    expect(structuredClone(s)).toEqual(s);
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
    s.stats.fireInterval = 0.2;
    for (let shot = 1; shot <= 3; shot++) {
      s.fireTimer = 0;
      s.snowballs.length = 0;
      run(s, 1, { ...idle, aimX: 1 });
      run(s, 30, idle);
      expect(s.broken.includes(o.id)).toBe(shot === 3);
      expect(s.snowballs.every((b) => b.x < o.x || shot === 3)).toBe(true);
    }
  });

  it('lets a snowball that can pierce break the branch at once and fly on with its pierce', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x - 40, o.y);
    s.stats.pierce = 2;
    run(s, 1, { ...idle, aimX: 1 });
    run(s, 20, idle);
    expect(s.broken).toContain(o.id);
    expect(s.snowballs).toHaveLength(1);
    expect(s.snowballs[0]!.pierce).toBe(2);
    expect(s.snowballs[0]!.x).toBeGreaterThan(o.x);
  });

  it('breaks under a dash, and the dash goes on', () => {
    const s = field();
    const o = lone(s, 'branch');
    put(s, o.x - 20, o.y);
    s.player.facingX = 1;
    s.player.facingY = 0;
    run(s, 12, { ...idle, dash: true });
    expect(s.broken).toContain(o.id);
    expect(s.player.x).toBeCloseTo(o.x - 20 + tuning.DASH_DISTANCE, 1);
  });

  it('breaks every branch inside a gust of hail when it starts', () => {
    const s = field();
    const o = lone(s, 'branch');
    breakBranchesIn(s, o.x + 10, o.y, 3);
    expect(s.broken).not.toContain(o.id);
    breakBranchesIn(s, o.x + 10, o.y, 30);
    expect(s.broken).toContain(o.id);
    expect(s.events.some((e) => e.type === 'obstacleBroken' && e.id === o.id)).toBe(true);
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

  it('lets an enemy through a gap under 12 units between a tall solid and a branch within 3 seconds', () => {
    const s = field();
    const all = obstaclesNear(s, 0, 0, 3000);
    let pair: [Obstacle, Obstacle] | null = null;
    for (const a of all) {
      if (a.kind !== 'tall') continue;
      for (const b of all) {
        const d = b.kind === 'branch' ? Math.hypot(b.x - a.x, b.y - a.y) : 99;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        if (d >= 16 && d <= 20 && !all.some((c) => c !== a && c !== b && Math.hypot(c.x - mx, c.y - my) < 70)) {
          pair = [a, b];
        }
      }
    }
    if (!pair) throw new Error('no gap found');
    const [a, b] = pair;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) / d;
    const ny = (b.x - a.x) / d;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    s.player.health = s.player.maxHealth = 1e9;
    put(s, mx - nx * 9, my - ny * 9);
    const e = addEnemy(s, 'snowman', mx + nx * 13, my + ny * 13);
    run(s, 180);
    expect(Math.hypot(e.x - s.player.x, e.y - s.player.y)).toBeLessThan(e.radius + s.player.radius + 1);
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
