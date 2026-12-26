// Mechanic 3: two thumbs at the same time, each works alone.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('she walks with the left thumb and aims with the right one, and each thumb changes only its own part', async () => {
  const h = await startHarness();
  h.touchDown(1, 100, 500);
  h.touchDown(2, 300, 500);
  h.advance(0.25);
  h.touchMove(1, 160, 500);
  h.touchMove(2, 300, 450);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(h.state.player.y).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(-1, 5);

  // The aim thumb turns right; she keeps walking right at the same speed.
  h.touchMove(2, 350, 500);
  let x = h.state.player.x;
  h.advance(0.5);
  expect(h.state.player.x - x).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);

  // The move thumb turns down; the aim stays right.
  h.touchMove(1, 100, 560);
  x = h.state.player.x;
  h.advance(0.5);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.state.player.y).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);

  // Lifting the move thumb stops her; the aim thumb still aims.
  h.touchUp(1, 100, 560);
  h.advance(0.1);
  const y = h.state.player.y;
  h.advance(0.5);
  expect(h.state.player.y).toBe(y);
  expect(h.debug.input()).toMatchObject({ moveX: 0, moveY: 0, aimX: 1 });
  expect(h.debug.sticks()).toEqual({ move: null, aim: { x: 300, y: 500 } });

  // Lifting the aim thumb leaves no aim.
  h.touchUp(2, 350, 500);
  h.advance(0.1);
  expect(h.debug.sticks()).toEqual({ move: null, aim: null });
});
