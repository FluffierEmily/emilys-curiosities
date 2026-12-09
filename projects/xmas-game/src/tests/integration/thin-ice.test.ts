// @vitest-environment node
// The thin ice of the lake: a layer of color codes that drains under her, breaks, and is water.
// These tests drive the game logic (`step`) on a run of the harness's seed, with no engine and no drawing.
import {
  ICE_CODE_BROKEN,
  ICE_CODE_CRACK_1,
  ICE_CODE_CRACK_2,
  ICE_CODE_CRACK_3,
  ICE_CODE_FALLING,
  ICE_CODE_NONE,
  ICE_CODE_THICK,
  ICE_CODE_THIN,
  ICE_COLS,
  createGame,
  iceCodeAt,
  idleInput,
  levelOf,
  step,
  tuning,
  type GameState,
  type GameEvent,
  type Input,
} from '../../game';
import { hurtPlayer } from '../../game/attacks';
import { ICE_CELL, iceMap } from '../../game/levels/level';
import { spotFree } from '../../game/terrain';

const DT = 1 / 60;
/** The seed of the harness's runs. */
const SEED = 7;

// The level is expanded once, here, so that no test pays for it.
beforeAll(() => {
  lakeMap(onLake());
});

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

/** The ice map of the lake, made once for all tests. */
let cachedMap: Uint8Array | null = null;
function lakeMap(state: GameState): Uint8Array {
  return (cachedMap ??= iceMap(levelOf(state)));
}

function centre(cell: number): { x: number; y: number } {
  return { x: ((cell % ICE_COLS) + 0.5) * ICE_CELL, y: (Math.floor(cell / ICE_COLS) + 0.5) * ICE_CELL };
}

/**
 * The first cell of `code` that starts a run of `runLength` such cells to its right, with a ring of
 * such cells round the run, and free ground at its centre. Searched away from the edges of the tile.
 */
function findCell(state: GameState, code: number, runLength = 1): number {
  const map = lakeMap(state);
  for (let j = 2; j < ICE_COLS - 2; j++) {
    for (let i = 2; i < ICE_COLS - 2 - runLength; i++) {
      let ok = true;
      for (let a = -1; a <= runLength && ok; a++) {
        for (let b = -1; b <= 1 && ok; b++) ok = map[(j + b) * ICE_COLS + i + a] === code;
      }
      const c = centre(j * ICE_COLS + i);
      if (ok && spotFree(state, c.x, c.y, state.player.radius)) return j * ICE_COLS + i;
    }
  }
  throw new Error('no such ice');
}

function stand(state: GameState, cell: number): void {
  const c = centre(cell);
  state.player.x = c.x;
  state.player.y = c.y;
}

test('thin ice under her cracks in stages, reaches 0, and breaks 2 seconds later', () => {
  const state = onLake();
  const cell = findCell(state, 2);
  stand(state, cell);
  const { x, y } = centre(cell);
  expect(iceCodeAt(state, x, y)).toBe(ICE_CODE_THIN);
  const seen = new Set<number>();
  let fallingAt = -1;
  let brokenAt = -1;
  run(state, 4, {}, (t) => {
    const code = iceCodeAt(state, x, y);
    seen.add(code);
    if (code === ICE_CODE_FALLING && fallingAt < 0) fallingAt = t;
    if (code === ICE_CODE_BROKEN && brokenAt < 0) brokenAt = t;
  });
  for (const code of [ICE_CODE_CRACK_1, ICE_CODE_CRACK_2, ICE_CODE_CRACK_3, ICE_CODE_FALLING, ICE_CODE_BROKEN]) {
    expect(seen.has(code)).toBe(true);
  }
  // 100 health at 60 a second: 0 after 1.67 seconds. Then 2 seconds.
  expect(fallingAt).toBeCloseTo(tuning.ICE_HEALTH / tuning.ICE_DRAIN, 1);
  expect(brokenAt - fallingAt).toBeCloseTo(tuning.ICE_BREAK_SECONDS, 1);
});

test('thick ice never changes under her', () => {
  const state = onLake();
  const cell = findCell(state, 1);
  stand(state, cell);
  const { x, y } = centre(cell);
  run(state, 10, {}, () => {
    expect(state.ice!.changed.length).toBe(0);
  });
  expect(iceCodeAt(state, x, y)).toBe(ICE_CODE_THICK);
  expect(state.player.health).toBe(state.player.maxHealth);
});

test('ice that breaks under her costs 15 health and puts her on thick ice or snow, safe for a second', () => {
  const state = onLake();
  const cell = findCell(state, 2);
  stand(state, cell);
  const events: GameEvent[] = [];
  const start = state.player.health;
  run(state, 4.5, {}, () => {
    for (const e of state.events) if (e.type === 'fellThroughIce') events.push(e);
  });
  expect(events.length).toBe(1);
  expect(state.player.health).toBe(start - tuning.ICE_FALL_DAMAGE);
  const code = iceCodeAt(state, state.player.x, state.player.y);
  expect([ICE_CODE_NONE, ICE_CODE_THICK]).toContain(code);
});

test('a hit in the second after a fall does not hurt her', () => {
  const state = onLake();
  const cell = findCell(state, 2);
  stand(state, cell);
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

test('broken ice blocks her walk, and a dash across a hole of 3 cells lands on the other side', () => {
  const state = onLake();
  // Walk: thick ice, the next three cells to the right broken.
  const row = findCell(state, 1, 6);
  stand(state, row);
  for (let k = 2; k <= 4; k++) state.ice!.codes[row + k] = ICE_CODE_BROKEN;
  run(state, 3, { moveX: 1 });
  expect(state.player.x).toBeLessThan((row % ICE_COLS) * ICE_CELL + 2 * ICE_CELL);
  expect(state.player.health).toBe(state.player.maxHealth);

  // Dash: from thick ice (a slide), over three broken cells, onto whole ground.
  const map = lakeMap(state);
  let start = -1;
  for (let j = 2; j < ICE_COLS - 2 && start < 0; j++) {
    for (let i = 2; i < ICE_COLS - 8 && start < 0; i++) {
      const c = j * ICE_COLS + i;
      let free = map[c] === 1;
      for (let k = 0; k <= 8 && free; k++) free = map[c + k] === 1 && spotFree(state, centre(c + k).x, centre(c + k).y, state.player.radius);
      if (free) start = c;
    }
  }
  expect(start).toBeGreaterThanOrEqual(0);
  for (let k = 1; k <= 3; k++) state.ice!.codes[start + k] = ICE_CODE_BROKEN;
  stand(state, start);
  state.player.facingX = 1;
  state.player.facingY = 0;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.dashCharges = state.player.maxDashCharges;
  const from = centre(start);
  run(state, DT, { dash: true });
  run(state, 0.5);
  expect(state.player.x).toBeGreaterThanOrEqual(from.x + tuning.DASH_DISTANCE - 0.5);
  expect(iceCodeAt(state, state.player.x, state.player.y)).not.toBe(ICE_CODE_BROKEN);
  expect(state.player.health).toBe(state.player.maxHealth);

  // A hole that the dash would end in: it stops before the hole.
  for (let k = 4; k <= 5; k++) state.ice!.codes[start + k] = ICE_CODE_BROKEN;
  stand(state, start);
  state.player.dashCharges = state.player.maxDashCharges;
  run(state, DT, { dash: true });
  run(state, 0.5);
  expect(state.player.x).toBeLessThan(from.x + ICE_CELL / 2);
  expect(iceCodeAt(state, state.player.x, state.player.y)).not.toBe(ICE_CODE_BROKEN);
});

test('a snowman on a cell that breaks is gone with no drop, and a snowman walking does not crack the ice', () => {
  const state = onLake();
  const cell = findCell(state, 2);
  const ice = state.ice!;
  const spot = centre(cell);
  // Her far from it, and safe, so that the cell is the only cause.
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
  // It walks toward her for 1 second: no cell changes.
  const base = lakeMap(state);
  run(state, 1);
  expect(state.enemies.length).toBe(1);
  expect(ice.codes).toEqual(base);
  // The cell under it falls apart in a moment.
  const under = ICE_COLS * Math.floor(e.y / ICE_CELL) + Math.floor(e.x / ICE_CELL);
  ice.codes[under] = ICE_CODE_FALLING;
  ice.breakCells[0] = under;
  ice.breakTimers[0] = 0.02;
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
  expect(iceCodeAt(state, 10, 10)).toBe(ICE_CODE_NONE);
});
