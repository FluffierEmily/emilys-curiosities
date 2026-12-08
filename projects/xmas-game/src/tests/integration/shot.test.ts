// M3: a shot that an elf threw hurts her, unless she dashes through it.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('a dash through a shot takes no damage, and a shot that she walks into takes its damage', async () => {
  const h = await startHarness();
  const p = h.state.player;
  const placeShot = (dy: number) =>
    h.state.shots.push({
      id: h.state.nextId++,
      x: p.x,
      y: p.y + dy,
      radius: tuning.SHOT_RADIUS,
      kind: 'ornament',
      vx: 0,
      vy: 0,
      damage: tuning.SHOT_DAMAGE,
      life: tuning.SHOT_LIFETIME,
    });
  // She faces down the screen at the start; a double tap dashes her through the shot.
  placeShot(tuning.DASH_DISTANCE / 2);
  h.tap(1, 100, 500);
  h.advance(0.1);
  h.touchDown(2, 100, 500);
  h.advance(0.3);
  h.touchUp(2, 100, 500);
  expect(p.y).toBeCloseTo(tuning.DASH_DISTANCE, 5);
  expect(p.health).toBe(p.maxHealth);
  expect(h.state.shots).toHaveLength(1);

  placeShot(12);
  h.walk(0, 1, 0.5);
  expect(p.health).toBeCloseTo(p.maxHealth - tuning.SHOT_DAMAGE, 5);
  expect(h.state.shots).toHaveLength(1);
});
