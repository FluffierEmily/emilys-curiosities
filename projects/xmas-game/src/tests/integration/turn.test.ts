// Mechanic 8: a turn of the screen in the middle of a run keeps the run and the input.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('turning to landscape and back keeps the run, and both held thumbs go on working', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  h.touchDown(1, 100, 500);
  h.touchDown(2, 300, 500);
  h.advance(0.25);
  h.touchMove(1, 160, 500);
  h.touchMove(2, 300, 450);
  h.advance(1);
  const before = h.debug.state();
  expect(before.viewHeight).toBeGreaterThan(before.viewWidth);

  h.setScreen(LANDSCAPE.width, LANDSCAPE.height);
  const turned = h.debug.state();
  expect(turned).toEqual({ ...before, viewWidth: before.viewHeight, viewHeight: before.viewWidth });
  expect(h.debug.sticks()).toEqual({ move: { x: 100, y: 500 }, aim: { x: 300, y: 500 } });

  // The same thumbs still move her right and aim up.
  h.advance(0.5);
  const after = h.debug.state();
  expect(after.phase).toBe('playing');
  expect(after.time).toBeCloseTo(before.time + 0.5, 5);
  expect(after.playerX - before.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(after.throwY).toBeCloseTo(-1, 5);

  // And back to portrait.
  h.setScreen(PORTRAIT.width, PORTRAIT.height);
  h.advance(0.5);
  expect(h.debug.state().playerX - after.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);

  h.touchUp(1, 160, 500);
  h.touchUp(2, 300, 450);
  h.advance(0.1);
  expect(h.debug.sticks()).toEqual({ move: null, aim: null });
});
