// Mechanic 2: the aim joystick sets the direction of her throws.
import { vi } from 'vitest';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a thumb on the right half throws the way it slides, with no snowman to aim at', async () => {
  const h = await startHarness();
  h.touchDown(1, 300, 500);
  h.advance(0.25);
  // A thumb that has not slid gives no aim, and with no snowman she does not throw.
  expect(h.debug.sticks().aim).toEqual({ x: 300, y: 500 });
  expect(h.state.snowballs).toHaveLength(0);

  h.touchMove(1, 300, 450);
  h.advance(0.1);
  expect(h.state.snowballs).toHaveLength(1);
  expect(h.state.player.throwX).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(-1, 5);
  expect(h.state.snowballs[0].vy).toBeLessThan(0);

  // Sliding left turns the next throw left.
  h.touchMove(1, 250, 500);
  h.advance(0.5);
  expect(h.state.player.throwX).toBeCloseTo(-1, 5);
  expect(h.state.player.throwY).toBeCloseTo(0, 5);
  // Aiming never moves her.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  h.touchUp(1, 250, 500);
  h.advance(0.1);
  expect(h.debug.sticks().aim).toBeNull();
  expect(h.debug.input()).toMatchObject({ aimX: 0, aimY: 0 });
});
