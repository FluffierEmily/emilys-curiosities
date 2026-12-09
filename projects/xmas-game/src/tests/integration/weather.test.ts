// Milestone T: ice makes her slide and snow does not; a gust of hail hurts her.
import { vi } from 'vitest';
import { onSnow, snowPatchesNear, tuning, type GameState } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** A spot in the lake, near the start, where `snow` says whether it is snow or ice. */
function spot(state: GameState, snow: boolean): { x: number; y: number } {
  const around = snowPatchesNear('lake', 0, 0, 600);
  for (const patch of around) {
    for (let dx = -60; dx <= 60; dx += 10) {
      const x = patch.x + dx;
      // The same ground along the whole stretch: `onSnow` reads the exact pixel, so an edge can be a pixel wide.
      let same = true;
      for (let d = 0; d <= 80 && same; d += 4) same = onSnow(state, x + d, patch.y) === snow;
      if (same) return { x, y: patch.y };
    }
  }
  throw new Error('no such spot in the lake');
}

test('she slides on ice and not on snow', async () => {
  const h = await startHarness();
  h.state.biome = 'lake';
  const p = h.state.player;
  const drift: number[] = [];
  for (const snow of [false, true]) {
    Object.assign(p, spot(h.state, snow), { vx: 0, vy: 0 });
    expect(onSnow(h.state, p.x, p.y)).toBe(snow);
    h.walk(1, 0, 0.2);
    const letGo = p.x;
    h.advance(0.1);
    drift.push(p.x - letGo);
  }
  // On ice she keeps moving after the thumb lifts; on snow she stops at once.
  expect(drift[0]).toBeGreaterThan(1);
  expect(drift[1]).toBeCloseTo(0, 5);
});

test('a gust of hail hurts her', async () => {
  const h = await startHarness();
  h.state.biome = 'forest';
  const p = h.state.player;
  h.state.attackTimers.hail = Infinity;
  h.state.zones.push({ id: h.state.nextId++, x: p.x, y: p.y, radius: 20, kind: 'hail', warn: 0.2, life: 2 });
  const start = p.health;
  h.advance(0.15);
  expect(p.health).toBe(start);
  h.advance(0.25);
  h.advance(1);
  expect(start - p.health).toBeCloseTo(tuning.HAIL_DPS * 1.2, 0);
});
