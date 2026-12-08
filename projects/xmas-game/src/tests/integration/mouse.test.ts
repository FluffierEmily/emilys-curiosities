// Mechanic 6: the mouse aims, and the aim returns to the nearest snowman when it rests.
import { vi } from 'vitest';
import { MOUSE_AIM_MS } from '../../engine/input';
import { LANDSCAPE, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a mouse move aims her throws, and a resting mouse gives the aim back to the nearest snowman', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.placeSnowman(0, 80);
  // With no aim she throws at the snowman below her.
  h.advance(0.1);
  expect(h.state.player.throwY).toBeCloseTo(1, 5);

  const c = h.center();
  h.mouseMove(c.x + 200, c.y);
  h.advance(0.5);
  expect(h.debug.input().aimX).toBeCloseTo(1, 5);
  expect(h.debug.input().aimY).toBeCloseTo(0, 5);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);
  expect(h.state.player.throwY).toBeCloseTo(0, 5);
  // The mouse only aims: she does not move.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  // A mouse that rests stops aiming, and the next throw goes to the snowman again.
  h.advance(MOUSE_AIM_MS / 1000 + 0.6);
  expect(h.debug.input()).toMatchObject({ aimX: 0, aimY: 0 });
  expect(h.state.player.throwX).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(1, 5);
});
