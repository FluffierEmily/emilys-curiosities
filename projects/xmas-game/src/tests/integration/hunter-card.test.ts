import { vi } from 'vitest';
import type { HunterKind } from '../../game';
import { newHunt } from '../../game/hunters';
import { type Harness, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** Puts a hunter that walks at (x, y) from her. */
function place(h: Harness, kind: HunterKind, x: number, y: number) {
  const e = h.placeSnowman(h.state.player.x + x, h.state.player.y + y);
  e.kind = kind;
  e.hunt = newHunt(kind);
  return e;
}

test('a hunter is reported when it comes into view, once, and the run holds still in the same step', async () => {
  const seen: HunterKind[] = [];
  let harness: Harness | null = null;
  const onHunter = vi.fn((kind: HunterKind) => {
    seen.push(kind);
    harness!.engine.setPaused(true);
  });
  const h = (harness = await startHarness({ callbacks: { onHunter } }));
  const half = h.debug.state().viewWidth / 2;
  const e = place(h, 'yuleCat', half + 30, 0);
  h.advance(0.1);
  expect(seen).toEqual([]);

  h.advance(3);
  expect(seen).toEqual(['yuleCat']);
  // It stands just inside the edge, and time stands still.
  expect(e.x - h.state.player.x).toBeGreaterThan(half - 10);
  expect(e.x - h.state.player.x).toBeLessThan(half);
  const { time } = h.state;
  h.advance(1);
  expect(h.state.time).toBe(time);

  h.engine.setPaused(false);
  h.advance(1);
  expect(h.state.time).toBeGreaterThan(time);
  place(h, 'yuleCat', 20, 40);
  h.advance(0.1);
  expect(seen).toEqual(['yuleCat']);
  place(h, 'krampus', -40, 40);
  h.advance(0.1);
  expect(seen).toEqual(['yuleCat', 'krampus']);
});
