// Mechanic 4: a double tap dashes once, and a single tap does not.
import { vi } from 'vitest';
import { DOUBLE_TAP_MS } from '../../engine/input';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a double tap on the left half dashes once along her facing and spends one charge', async () => {
  const h = await startHarness();
  // She faces down the screen at the start.
  expect([h.state.player.facingX, h.state.player.facingY]).toEqual([0, 1]);
  h.tap(1, 100, 500);
  h.advance(0.1);
  expect(h.state.player.dashCharges).toBe(1);
  h.touchDown(2, 100, 500);
  h.advance(0.5);
  expect(h.state.player.dashCharges).toBe(0);
  expect(h.state.player.x).toBeCloseTo(0, 5);
  expect(h.state.player.y).toBeCloseTo(tuning.DASH_DISTANCE, 5);
  // The second touch stays a joystick; it neither moves her nor dashes again.
  h.advance(0.5);
  expect(h.state.player.y).toBeCloseTo(tuning.DASH_DISTANCE, 5);
  h.touchUp(2, 100, 500);
  h.advance(0.1);
  expect(h.state.player.dashCharges).toBe(0);
});

test('a single tap does not dash, nor do two taps too far apart', async () => {
  const h = await startHarness();
  h.tap(1, 100, 500);
  h.advance(0.5);
  expect(h.state.player.dashCharges).toBe(1);
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  h.advance(DOUBLE_TAP_MS / 1000);
  h.tap(2, 100, 500);
  h.advance(0.5);
  expect(h.state.player.dashCharges).toBe(1);
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
});
