// Mechanic 7: the keyboard. WASD moves, Space dashes, Shift curls.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { tuning } from '../../game';
import { LANDSCAPE, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('WASD moves her while the keys are held', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.keyDown('KeyD');
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  h.keyUp('KeyD');
  h.keyDown('KeyW');
  h.advance(0.5);
  expect(h.state.player.y).toBeCloseTo(-tuning.PLAYER_SPEED / 2, 0);
  h.keyUp('KeyW');
  const at = [h.state.player.x, h.state.player.y];
  h.advance(0.5);
  expect([h.state.player.x, h.state.player.y]).toEqual(at);
});

test('Space dashes once along her facing, however long it is held', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  // A short step right turns her to face right.
  h.keyDown('KeyD');
  h.advance(STEP);
  h.keyUp('KeyD');
  const x = h.state.player.x;
  h.keyDown('Space');
  h.advance(1);
  expect(h.state.player.dashCharges).toBe(0);
  // One dash, and then she walks on.
  const walked = (1 - tuning.DASH_DURATION) * tuning.PLAYER_SPEED;
  expect(h.state.player.x - x).toBeCloseTo(tuning.DASH_DISTANCE + walked, 5);
  h.keyUp('Space');
});

test('holding Shift curls and charges, and letting go pushes a close snowman away', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  const snowman = h.placeSnowman(0, -15);
  h.keyDown('ShiftLeft');
  // A held move key does not move her while she is curled.
  h.keyDown('KeyA');
  h.advance(tuning.CURL_CHARGE_TIME + 0.1);
  expect(h.state.player.curled).toBe(true);
  expect(h.state.player.curlCharge).toBe(1);
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  h.keyUp('KeyA');
  h.keyUp('ShiftLeft');
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.player.burstRadius).toBe(tuning.CURL_BURST_RADIUS_MAX);
  const touching = h.state.player.radius + snowman.radius;
  expect(snowman.y).toBeCloseTo(-(touching + tuning.CURL_BURST_FORCE_MAX - h.state.enemySpeed * STEP), 2);
});
