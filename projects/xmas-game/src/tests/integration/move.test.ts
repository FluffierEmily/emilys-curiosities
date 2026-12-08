// Mechanic 1: the move joystick moves her.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a thumb on the left half moves her the way it slides, at full speed past the stick radius', async () => {
  const h = await startHarness();
  h.touchDown(1, 100, 500);
  h.advance(0.25);
  // Still where it went down: she stands.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  expect(h.debug.sticks().move).toEqual({ x: 100, y: 500 });

  h.touchMove(1, 160, 500);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(h.state.player.y).toBeCloseTo(0, 5);

  // The same thumb slides up: she turns and walks up the screen.
  const x = h.state.player.x;
  h.touchMove(1, 100, 440);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.state.player.y).toBeCloseTo(-tuning.PLAYER_SPEED, 0);

  // Lifting the thumb stops her.
  h.touchUp(1, 100, 440);
  h.advance(0.1);
  const at = { x: h.state.player.x, y: h.state.player.y };
  h.advance(0.5);
  expect({ x: h.state.player.x, y: h.state.player.y }).toEqual(at);
  expect(h.debug.sticks().move).toBeNull();
});
