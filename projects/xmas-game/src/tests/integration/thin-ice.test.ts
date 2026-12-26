// @vitest-environment node
// The thin ice of the lake: a layer of one byte for each unit of the level that drains under her
// feet, breaks pixel by pixel, and is water. These tests drive the game logic (`step`) on a run of
// the harness's seed, with no engine and no drawing.
import {
  CRACK_TILE,
  ICE_BROKEN,
  ICE_SIDE,
  ICE_SOLID,
  ICE_THIN_MAX,
  ICE_THIN_MIN,
  createGame,
  crackThreshold,
  groundKindAt,
  iceCodeAt,
  icePixelAt,
  idleInput,
  levelOf,
  step,
  tuning,
  type GameEvent,
  type GameState,
  type GroundKind,
  type Input,
} from '../../game';
import { hurtPlayer } from '../../game/attacks';
import { spotFree } from '../../game/terrain';

const DT = 1 / 60;
/** The seed of the harness's runs. */
const SEED = 7;

/** A run on the real lake, with its obstacles broken and nothing else on the field. */
function onLake(): GameState {
  const state = createGame(SEED);
  state.biome = 'lake';
  state.spawnBudget = -Infinity;
  state.chestTimer = Infinity;
  state.broken.push(...levelOf(state).obstacles.map((o) => o.id));
  state.fireTimer = 1e9;
  run(state, DT);
  return state;
}

/** Runs steps of 1/60 second. `each` sees the state after each step. */
function run(state: GameState, seconds: number, input: Partial<Input> = {}, each?: (t: number) => void): void {
  const n = Math.round(seconds / DT);
  for (let i = 1; i <= n; i++) {
    step(state, { ...idleInput(), ...input }, DT);
    each?.(i * DT);
  }
}

/**
 * The centre of the first pixel (from the top left, in strides of 8) where the ground is `kind`
 * round it in a disc of 14 units and along the row to the right for `reach` units, and a body
 * can stand. Searched away from the edges of the tile.
 */
function findSpot(state: GameState, kind: GroundKind, reach = 0): { x: number; y: number } {
  for (let y = 40; y < ICE_SIDE - 40; y += 8) {
    for (let x = 40; x < ICE_SIDE - 40 - reach; x += 8) {
      let ok = true;
      for (let a = 0; a < 8 && ok; a++) {
        ok = groundKindAt(state, x + Math.cos(a * 0.785) * 14, y + Math.sin(a * 0.785) * 14) === kind;
      }
      for (let d = 0; d <= reach && ok; d += 4) {
        ok = groundKindAt(state, x + d, y) === kind && groundKindAt(state, x + d, y - 12) === kind && groundKindAt(state, x + d, y + 12) === kind;
        ok &&= spotFree(state, x + d, y, state.player.radius);
      }
      if (ok && groundKindAt(state, x, y) === kind && spotFree(state, x, y, state.player.radius)) return { x: x + 0.5, y: y + 0.5 };
    }
  }
  throw new Error('no such ground');
}

function stand(state: GameState, at: { x: number; y: number }): void {
  state.player.x = at.x;
  state.player.y = at.y;
}

/** Sets a block of pixels to broken. */
function breakBlock(state: GameState, x0: number, x1: number, y0: number, y1: number): void {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) state.ice!.codes[icePixelAt(x, y)] = ICE_BROKEN;
}

test('thin ice under her cracks through the damage codes, counts down, and breaks pixel by pixel round her centre', () => {
  const state = onLake();
  const at = findSpot(state, 'thinIce');
  stand(state, at);
  const near = { x: at.x + 7, y: at.y };
  const far = { x: at.x + 12, y: at.y };
  let fallingAt = -1;
  let brokenAt = -1;
  let midDamage = false;
  let nearThen = 0;
  let farThen = 0;
  run(state, 4, {}, (t) => {
    const code = iceCodeAt(state, at.x, at.y);
    if (code > ICE_THIN_MIN + 50 && code < ICE_THIN_MAX - 50) midDamage = true;
    if (code >= ICE_THIN_MAX && fallingAt < 0) fallingAt = t;
    if (code === ICE_BROKEN && brokenAt < 0) {
      brokenAt = t;
      nearThen = iceCodeAt(state, near.x, near.y);
      farThen = iceCodeAt(state, far.x, far.y);
    }
  });
  expect(midDamage).toBe(true);
  // 100 health at 400 a second: 0 after a quarter second. Then 0.6 seconds, and up to 0.1 for the hash.
  expect(fallingAt).toBeCloseTo(tuning.ICE_HEALTH / tuning.ICE_DRAIN, 1);
  expect(brokenAt).toBeGreaterThan(tuning.ICE_HEALTH / tuning.ICE_DRAIN + tuning.ICE_BREAK_SECONDS - 0.05);
  expect(brokenAt).toBeLessThan(tuning.ICE_HEALTH / tuning.ICE_DRAIN + tuning.ICE_BREAK_SECONDS + 0.4);
  // 7 units away the drain is a fraction, and 12 units away there is none.
  expect(nearThen).toBeGreaterThan(ICE_THIN_MIN);
  expect(nearThen).toBeLessThan(ICE_THIN_MAX - 100);
  expect(farThen).toBeLessThanOrEqual(ICE_THIN_MIN);
  // The box of the last changed pixels is a small one.
  const ice = state.ice!;
  expect(ice.changedCount).toBeGreaterThan(0);
  expect(ice.changed[2]! - ice.changed[0]!).toBeLessThan(40);
});

test('a change at the corner of the tile is reported as a few small boxes, not as the whole tile', () => {
  const state = onLake();
  stand(state, { x: 2, y: 2 });
  state.protectionTimer = 0;
  // Thin ice round her, wherever the level has none, on both sides of both edges.
  for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) state.ice!.codes[icePixelAt(x, y)] = ICE_THIN_MIN;
  const before = Uint8Array.from(state.ice!.codes);
  step(state, idleInput(), DT);
  const ice = state.ice!;
  expect(ice.changedCount).toBeGreaterThan(1);
  expect(ice.changedCount).toBeLessThanOrEqual(8);
  let area = 0;
  for (let i = 0; i < ice.changedCount; i++) {
    const [l, t, r, b] = [ice.changed[i * 4]!, ice.changed[i * 4 + 1]!, ice.changed[i * 4 + 2]!, ice.changed[i * 4 + 3]!];
    expect(r).toBeGreaterThanOrEqual(l);
    expect(b).toBeGreaterThanOrEqual(t);
    area += (r - l + 1) * (b - t + 1);
  }
  expect(area).toBeGreaterThan(0);
  expect(area).toBeLessThan(3000);
  // Each pixel that changed lies in one of the boxes. A `mark` that leaves one out fails here.
  let changedPixels = 0;
  for (let p = 0; p < ice.codes.length; p++) {
    if (ice.codes[p] === before[p]) continue;
    changedPixels++;
    const px = p % ICE_SIDE;
    const py = Math.floor(p / ICE_SIDE);
    let inBox = false;
    for (let i = 0; i < ice.changedCount; i++) {
      if (px >= ice.changed[i * 4]! && px <= ice.changed[i * 4 + 2]! && py >= ice.changed[i * 4 + 1]! && py <= ice.changed[i * 4 + 3]!) inBox = true;
    }
    expect(inBox, `pixel ${px},${py} is in no box`).toBe(true);
  }
  expect(changedPixels).toBeGreaterThan(0);
});

test('thick ice under her does not change in 10 seconds', () => {
  const state = onLake();
  const at = findSpot(state, 'ice');
  stand(state, at);
  run(state, 10, {}, () => {
    expect(state.ice!.changedCount).toBe(0);
  });
  expect(iceCodeAt(state, at.x, at.y)).toBe(ICE_SOLID);
  expect(state.ice!.breaking).toBe(0);
  expect(state.player.health).toBe(state.player.maxHealth);
});

test('ice that breaks under her costs 15 health and puts her on ground that never breaks', () => {
  const state = onLake();
  stand(state, findSpot(state, 'thinIce'));
  const events: GameEvent[] = [];
  const start = state.player.health;
  run(state, 4.5, {}, () => {
    for (const e of state.events) if (e.type === 'fellThroughIce') events.push(e);
  });
  expect(events.length).toBe(1);
  expect(state.player.health).toBe(start - tuning.ICE_FALL_DAMAGE);
  expect(iceCodeAt(state, state.player.x, state.player.y)).toBe(ICE_SOLID);
});

test('a hit in the second after a fall does not hurt her', () => {
  const state = onLake();
  stand(state, findSpot(state, 'thinIce'));
  let fell = false;
  for (let i = 0; i < 400 && !fell; i++) {
    step(state, idleInput(), DT);
    fell = state.events.some((e) => e.type === 'fellThroughIce');
  }
  expect(fell).toBe(true);
  const health = state.player.health;
  run(state, 0.5);
  expect(hurtPlayer(state, 10, false)).toBe(false);
  expect(state.player.health).toBe(health);
  run(state, 0.6);
  expect(hurtPlayer(state, 10, false)).toBe(true);
});

test('broken ice blocks her walk, and a dash across a hole lands on the other side', () => {
  const state = onLake();
  const dist = tuning.DASH_DISTANCE;
  // Walk: thick ice, a hole of 24 units from 12 units to her right.
  const start = findSpot(state, 'ice', dist + 12);
  stand(state, start);
  breakBlock(state, start.x + 12, start.x + 36, start.y - 14, start.y + 14);
  run(state, 3, { moveX: 1 });
  expect(state.player.x).toBeLessThan(start.x + 12);
  expect(state.player.health).toBe(state.player.maxHealth);

  // Dash: from thick ice (a slide), over the hole, onto whole ground.
  stand(state, start);
  state.player.facingX = 1;
  state.player.facingY = 0;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.dashCharges = state.player.maxDashCharges;
  run(state, DT, { dash: true });
  run(state, 0.5);
  expect(state.player.x).toBeGreaterThanOrEqual(start.x + dist - 0.5);
  expect(iceCodeAt(state, state.player.x, state.player.y)).not.toBe(ICE_BROKEN);
  expect(state.player.health).toBe(state.player.maxHealth);

  // A hole that the dash would end in: it stops before the hole.
  breakBlock(state, start.x + dist - 6, start.x + dist + 10, start.y - 14, start.y + 14);
  stand(state, start);
  state.player.dashCharges = state.player.maxDashCharges;
  run(state, DT, { dash: true });
  run(state, 0.5);
  expect(state.player.x).toBeLessThan(start.x + 12);
  expect(iceCodeAt(state, state.player.x, state.player.y)).not.toBe(ICE_BROKEN);
});

test('a snowman on a pixel that breaks is gone with no drop, and a snowman walking does not crack the ice', () => {
  const state = onLake();
  const ice = state.ice!;
  const spot = findSpot(state, 'thinIce');
  // Her far from it, and safe, so that the pixel is the only cause.
  state.player.x = spot.x + 400;
  state.player.y = spot.y;
  state.protectionTimer = 1e9;
  const e = {
    id: state.nextId++,
    ...spot,
    radius: tuning.SNOWMAN_RADIUS,
    health: 1000,
    maxHealth: 1000,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 0,
    kind: 'snowman' as const,
  };
  state.enemies.push(e);
  // It walks toward her for 1 second: no pixel changes.
  run(state, 1, {}, () => {
    expect(ice.changedCount).toBe(0);
  });
  expect(state.enemies.length).toBe(1);
  expect(ice.breaking).toBe(0);
  // The pixel under it is about to break.
  const under = icePixelAt(e.x, e.y);
  ice.codes[under] = 230;
  ice.damage[under] = 5;
  ice.breakList[0] = under;
  ice.breaking = 1;
  const defeated = state.defeated;
  let sank: GameEvent | undefined;
  run(state, 0.2, {}, () => {
    sank ??= state.events.find((v) => v.type === 'enemySank');
  });
  expect(sank).toBeDefined();
  expect(state.enemies.length).toBe(0);
  expect(state.treats.length).toBe(0);
  expect(state.defeated).toBe(defeated);
});

test('in the forest the state has no ice layer', () => {
  const state = createGame(SEED);
  state.spawnBudget = -Infinity;
  expect(state.biome).toBe('forest');
  run(state, 0.5);
  expect(state.ice).toBeNull();
  expect(iceCodeAt(state, 10, 10)).toBe(0);
});

test('the crack pattern is fixed, covers 12% to 18% of a tile, and holds every tier in every block', () => {
  let covered = 0;
  const values = new Set<number>();
  let min = 999;
  let max = 0;
  for (let y = 0; y < CRACK_TILE; y++) {
    for (let x = 0; x < CRACK_TILE; x++) {
      const v = crackThreshold(x, y);
      // The same on every call, and the same in every copy of the tile.
      expect(crackThreshold(x + CRACK_TILE * 2, y - CRACK_TILE)).toBe(v);
      if (v === 0) continue;
      covered++;
      values.add(v);
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  }
  const share = covered / (CRACK_TILE * CRACK_TILE);
  expect(share).toBeGreaterThanOrEqual(0.12);
  expect(share).toBeLessThanOrEqual(0.18);
  expect(min).toBeGreaterThanOrEqual(3);
  expect(max).toBeLessThanOrEqual(ICE_THIN_MAX);
  expect(values.size).toBeGreaterThan(60);
  // Along a line the threshold differs from pixel to pixel: some neighbours differ by more than 0.
  let rising = 0;
  for (let y = 0; y < CRACK_TILE; y++) {
    for (let x = 0; x < CRACK_TILE - 1; x++) {
      const a = crackThreshold(x, y);
      const b = crackThreshold(x + 1, y);
      if (a > 0 && b > 0 && a !== b) rising++;
    }
  }
  expect(rising).toBeGreaterThan(100);  // Every block of 24 by 24 pixels holds a crack pixel under 35% of the damage range and one over 65%.
  const code = (f: number): number => ICE_THIN_MIN + f * (ICE_THIN_MAX - ICE_THIN_MIN);
  for (let by = 0; by < CRACK_TILE; by += 24) {
    for (let bx = 0; bx < CRACK_TILE; bx += 24) {
      let low = false;
      let high = false;
      for (let y = by; y < by + 24; y++) {
        for (let x = bx; x < bx + 24; x++) {
          const v = crackThreshold(x, y);
          if (v === 0) continue;
          low ||= v < code(0.35);
          high ||= v > code(0.65);
        }
      }
      expect({ bx, by, low, high }).toEqual({ bx, by, low: true, high: true });
    }
  }
});
