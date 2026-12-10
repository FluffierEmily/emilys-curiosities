// Mechanic 10: the edge arrow points at a chest off the screen and hides when it is on the screen.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// At 390 by 844 CSS px the safe area starts 1 unit in from each edge that the canvas hangs past.
function expectInsideSafe(h: Harness, x: number, y: number): void {
  const { viewWidth, viewHeight } = h.debug.state();
  expect(x).toBeGreaterThanOrEqual(1);
  expect(x).toBeLessThanOrEqual(viewWidth - 1);
  expect(y).toBeGreaterThanOrEqual(1);
  expect(y).toBeLessThanOrEqual(viewHeight - 1);
}

test('in portrait an arrow at the top edge points up at a chest far above, and hides as she walks up to it', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  const chest = h.placeChest(0, -300);
  h.advance(STEP);
  const [arrow] = h.debug.arrows();
  expect(h.debug.arrows()).toHaveLength(1);
  expect(arrow.chest).toBe(chest.id);
  expect(arrow.angle).toBeCloseTo(-Math.PI / 2, 5);
  // Level with her, at the top of the safe area.
  expect(arrow.x).toBe(Math.floor(h.debug.state().viewWidth / 2));
  expect(arrow.y).toBe(1 + 3);
  expectInsideSafe(h, arrow.x, arrow.y);

  // Off to the side and above, it turns to follow.
  h.walk(-1, 0, 1);
  const turned = h.debug.arrows()[0];
  expect(turned.angle).toBeCloseTo(Math.atan2(-300 - h.state.player.y, -h.state.player.x), 1);
  expectInsideSafe(h, turned.x, turned.y);

  h.walk(1, -1, 3);
  expect(h.debug.state().chests).toHaveLength(1);
  expect(h.debug.arrows()).toHaveLength(0);
});

test('in landscape an arrow at the right edge points at a chest far to the right, and hides once it is on the screen', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.placeChest(400, 0);
  h.advance(STEP);
  const [arrow] = h.debug.arrows();
  expect(arrow.angle).toBeCloseTo(0, 5);
  expect(arrow.x).toBe(h.debug.state().viewWidth - 1 - 3);
  expect(arrow.y).toBe(Math.floor(h.debug.state().viewHeight / 2));
  expectInsideSafe(h, arrow.x, arrow.y);

  h.walk(1, 0, 4);
  expect(h.debug.state().chests).toHaveLength(1);
  expect(h.debug.arrows()).toHaveLength(0);
});
