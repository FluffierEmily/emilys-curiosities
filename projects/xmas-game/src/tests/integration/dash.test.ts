// Mechanic 4: a flick dashes once, the way it went.
import { vi } from 'vitest';
import { ICE_BROKEN, ICE_FALLING_MIN, groundKindAt, iceCodeAt, tuning, type GroundKind } from '../../game';
import { tryRevive } from '../../game/items';
import { spotFree } from '../../game/terrain';
import { FRAME_MS, startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a flick anywhere dashes once the way it went and spends one charge', async () => {
  const h = await startHarness();
  // She faces down the screen at the start.
  expect([h.state.player.facingX, h.state.player.facingY]).toEqual([0, 1]);
  h.flick(1, 1, 0);
  h.advance(0.5);
  expect(h.state.player.dashCharges).toBe(0);
  expect(h.state.player.y).toBeCloseTo(0, 5);
  // After the dash she walks on.
  const x = h.state.player.x;
  expect(x).toBeGreaterThan(tuning.DASH_DISTANCE);
  h.advance(1);
  expect(h.state.player.x - x).toBeCloseTo(tuning.PLAYER_SPEED, 5);
});

test('while one thumb runs, a flick of the other dashes its own way, and then she runs on by the first', async () => {
  const h = await startHarness();
  const p = h.state.player;
  h.touchDown(1, 300, 600);
  h.touchMove(1, 360, 600);
  h.advance(0.3);
  h.flick(2, 0, -1);
  const x = p.x;
  h.advance(tuning.DASH_DURATION);
  expect(p.y).toBeCloseTo(-tuning.DASH_DISTANCE, 0);
  expect(p.x).toBeCloseTo(x, 0);
  const y = p.y;
  h.advance(0.5);
  expect(p.x - x).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(p.y).toBeCloseTo(y, 5);
});

test('after a dash she walks on the same way, until a new input turns her and its end stops her', async () => {
  const h = await startHarness();
  const p = h.state.player;
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(1);
  const y = p.y;
  h.advance(1);
  expect(p.y - y).toBeCloseTo(tuning.PLAYER_SPEED, 5);
  expect(p.x).toBeCloseTo(0, 5);

  const at = { x: p.x, y: p.y };
  h.walk(1, 0, 0.5);
  expect(p.x - at.x).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(p.y).toBeCloseTo(at.y, 5);
  h.advance(0.1);
  const stop = { x: p.x, y: p.y };
  h.advance(0.5);
  expect({ x: p.x, y: p.y }).toEqual(stop);
});

test('a curl ends her walking on', async () => {
  const h = await startHarness();
  const p = h.state.player;
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(0.5);
  h.holdCurl(1);
  h.advance(0.1);
  h.touchUp(1, 300, 500);
  h.advance(0.1);
  const y = p.y;
  h.advance(0.5);
  expect(p.y).toBe(y);
});

/** Puts her on the lake where the ground is `kind` from 12 units behind her to `reach` units to her right. */
function onLake(h: Harness, kind: GroundKind, reach: number): void {
  const { state } = h;
  state.biome = 'lake';
  const free = (x: number, y: number): boolean => {
    for (let d = -12; d <= reach; d += 3) {
      for (let off = -12; off <= 12; off += 6) if (groundKindAt(state, x + d, y + off) !== kind) return false;
      if (!spotFree(state, x + d, y, state.player.radius)) return false;
    }
    return true;
  };
  for (let y = 40; y < 1160; y += 8) {
    for (let x = 40; x < 1160 - reach; x += 8) {
      if (!free(x + 0.5, y + 0.5)) continue;
      state.player.x = x + 0.5;
      state.player.y = y + 0.5;
      state.player.facingX = 1;
      state.player.facingY = 0;
      return;
    }
  }
  throw new Error('no such ground');
}

test('a slide on ice never gets slower than her walk, and she walks on from it', async () => {
  const h = await startHarness();
  onLake(h, 'ice', 170);
  const p = h.state.player;
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(FRAME_MS / 1000);
  for (let i = 0; i < 90; i++) {
    const x = p.x;
    h.advance(FRAME_MS / 1000);
    expect((p.x - x) / (FRAME_MS / 1000)).toBeGreaterThanOrEqual(tuning.PLAYER_SPEED - 1e-6);
  }
  expect(p.slideTimer).toBe(0);
  expect(p.vx).toBeCloseTo(tuning.PLAYER_SPEED, 5);
});

test('thin ice under her breaks within 0.7 seconds when she stands', async () => {
  const h = await startHarness();
  onLake(h, 'thinIce', 12);
  const { x, y } = h.state.player;
  h.advance(0.7);
  expect(iceCodeAt(h.state, x, y)).toBe(ICE_BROKEN);
  expect(h.state.player.health).toBe(h.state.player.maxHealth - tuning.ICE_FALL_DAMAGE);
});

test.each([
  ['from a stand', 0],
  ['after a walk', 1],
])('whole thin ice holds for a full curl charge and breaks by 2.2 seconds, %s', async (_name, seconds) => {
  const h = await startHarness();
  onLake(h, 'thinIce', 75);
  const p = h.state.player;
  if (seconds > 0) {
    p.vx = tuning.PLAYER_SPEED;
    h.walk(1, 0, seconds);
  }
  h.keyDown('ShiftLeft');
  h.advance(1.3);
  expect(p.curlCharge).toBe(1);
  expect(p.curled).toBe(true);
  expect(p.health).toBe(p.maxHealth);
  h.advance(0.9);
  expect(p.health).toBeLessThan(p.maxHealth);
  h.keyUp('ShiftLeft');
});

test('one walk across fresh thin ice does not break it under or behind her', async () => {
  const h = await startHarness();
  onLake(h, 'thinIce', 75);
  const p = h.state.player;
  const { x, y } = p;
  // She comes on at her walking speed.
  p.vx = tuning.PLAYER_SPEED;
  h.walk(1, 0, 1.1);
  expect(p.x - x).toBeGreaterThan(60);
  expect(p.health).toBe(p.maxHealth);
  for (let d = 0; d <= p.x - x; d++) expect(iceCodeAt(h.state, x + d, y)).toBeLessThan(ICE_FALLING_MIN);
});

test('a dash from the snow onto the ice does not stop her', async () => {
  const h = await startHarness();
  const { state } = h;
  const p = state.player;
  state.biome = 'lake';
  // A shore: snow under her, and ice from 20 to 100 units to her right.
  const shore = (x: number, y: number) => {
    if (groundKindAt(state, x, y) !== 'snow') return false;
    for (let d = 0; d <= 100; d += 4) {
      if (!spotFree(state, x + d, y, p.radius)) return false;
      const kind = groundKindAt(state, x + d, y);
      if (d >= 20 && kind !== 'ice' && kind !== 'thinIce') return false;
    }
    return true;
  };
  let found = false;
  for (let y = 40; y < 1160 && !found; y += 6) {
    for (let x = 40; x < 1060 && !found; x += 6) {
      if (!shore(x + 0.5, y + 0.5)) continue;
      Object.assign(p, { x: x + 0.5, y: y + 0.5, facingX: 1, facingY: 0 });
      found = true;
    }
  }
  expect(found).toBe(true);
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(FRAME_MS / 1000);
  expect(p.slideTimer).toBe(0);
  for (let i = 0; i < 40; i++) {
    const x = p.x;
    h.advance(FRAME_MS / 1000);
    expect((p.x - x) / (FRAME_MS / 1000)).toBeGreaterThanOrEqual(tuning.PLAYER_SPEED - 1e-6);
  }
});

test('a revive in the middle of a slide leaves her where she is', async () => {
  const h = await startHarness();
  onLake(h, 'ice', 170);
  const p = h.state.player;
  h.giveItem('necklace');
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(0.1);
  expect(p.slideTimer).toBeGreaterThan(0);
  expect(tryRevive(h.state)).toBe(true);
  const at = { x: p.x, y: p.y };
  h.advance(1);
  expect({ x: p.x, y: p.y }).toEqual(at);
});

test('a new stage ends her walking on', async () => {
  const h = await startHarness();
  const p = h.state.player;
  h.keyDown('Space');
  h.keyUp('Space');
  h.advance(0.5);
  h.state.portal = { id: h.state.nextId++, x: p.x, y: p.y, radius: tuning.PORTAL_RADIUS };
  h.advance(0.1);
  expect(h.state.stage).toBe(1);
  const at = { x: p.x, y: p.y };
  h.advance(0.5);
  expect({ x: p.x, y: p.y }).toEqual(at);
});
