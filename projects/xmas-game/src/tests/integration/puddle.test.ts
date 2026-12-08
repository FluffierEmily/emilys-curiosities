// M3: a puddle of AC fluid slows her walk.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('inside a puddle she covers the puddle share of the distance that she covers outside it', async () => {
  const h = await startHarness();
  const p = h.state.player;
  let x0 = p.x;
  h.walk(1, 0, 0.3);
  const outside = p.x - x0;
  expect(outside).toBeGreaterThan(0);

  // A puddle that she stays inside for the whole walk.
  h.state.zones.push({
    id: h.state.nextId++,
    kind: 'puddle',
    x: p.x + outside / 2,
    y: p.y,
    radius: tuning.PUDDLE_RADIUS,
    warn: 0,
    life: tuning.PUDDLE_LIFE,
  });
  x0 = p.x;
  h.walk(1, 0, 0.3);
  expect((p.x - x0) / outside).toBeCloseTo(tuning.PUDDLE_SLOW, 3);
});
