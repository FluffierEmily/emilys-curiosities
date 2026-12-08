// Mechanic 5: the curl. Hold the button to charge, release to push snowmen away.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('holding the curl button curls her up and charges; releasing it pushes a close snowman away', async () => {
  const h = await startHarness();
  const snowman = h.placeSnowman(20, 0);
  const button = h.curlButton();
  h.touchDown(1, button.x, button.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(true);
  // The button's touch is not a joystick.
  expect(h.debug.sticks().move).toBeNull();

  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBeCloseTo(0.5 + STEP / tuning.CURL_CHARGE_TIME, 1);
  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBe(1);
  // While she charges, she stays put and the snowman walks up to her.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  const touching = h.state.player.radius + snowman.radius;
  expect(snowman.x).toBeCloseTo(touching, 2);

  h.touchUp(1, button.x, button.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.player.curlCharge).toBe(0);
  expect(h.state.player.burstRadius).toBe(tuning.CURL_BURST_RADIUS_MAX);
  // A full charge pushes it the full force; it then walks back for one step.
  const pushed = touching + tuning.CURL_BURST_FORCE_MAX - h.state.enemySpeed * STEP;
  expect(snowman.x).toBeCloseTo(pushed, 2);
  expect(snowman.y).toBeCloseTo(0, 5);
});
