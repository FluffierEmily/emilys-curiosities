// The wolf: it stops 40 units away, gets ready for a second, and leaps. A step to the side dodges it.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { newWolf } from '../../game/wolf';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

async function withWolf() {
  const h = await startHarness();
  const e = h.placeSnowman(0, tuning.WOLF_STAND_DISTANCE);
  e.kind = 'wolf';
  e.wolf = newWolf();
  return h;
}

test('a wolf 40 units away hits her once for 12 when she stands still', async () => {
  const h = await withWolf();
  const before = h.state.player.health;
  h.advance(tuning.WOLF_READY_TIME + tuning.WOLF_LEAP_TIME);
  expect(before - h.state.player.health).toBeCloseTo(tuning.WOLF_DAMAGE, 5);
});

test('a wolf that she walks away from sideways does not hit her', async () => {
  const h = await withWolf();
  const before = h.state.player.health;
  h.walk(1, 0, tuning.WOLF_READY_TIME + tuning.WOLF_LEAP_TIME);
  expect(h.state.player.health).toBe(before);
});
