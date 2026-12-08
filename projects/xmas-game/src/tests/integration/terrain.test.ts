// Milestone T: obstacles stop her walk, and a dash breaks a branch and goes on.
import { vi } from 'vitest';
import { obstaclesNear, tuning, type GameState, type Obstacle, type ObstacleKind } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/**
 * The first obstacle of `kind` in the fixed layout with nothing else near the stretch of
 * ground from `before` units left of its base to `after` units right of it.
 */
function lonely(state: GameState, kind: ObstacleKind, before: number, after: number): Obstacle {
  const found = obstaclesNear(state, 0, 0, 1600).find((o) => {
    if (o.kind !== kind) return false;
    const mid = (after - before) / 2;
    const half = (after + before) / 2 + 2 * tuning.LOW_RADIUS;
    return obstaclesNear(state, o.x + mid, o.y, half).length === 1;
  });
  if (!found) throw new Error(`no lonely ${kind} in the layout`);
  return found;
}

test('a tall solid stops her walk at its base', async () => {
  const h = await startHarness();
  const p = h.state.player;
  const o = lonely(h.state, 'tall', 40, 0);
  p.x = o.x - 30;
  p.y = o.y;
  h.advance(0.1);
  expect(h.debug.obstacles().map((d) => d.id)).toContain(o.id);
  // A second of walk would carry her 60 units, past the tree, if nothing stood there.
  h.walk(1, 0, 1);
  expect(p.x).toBeCloseTo(o.x - o.radius - p.radius, 3);
  expect(p.y).toBeCloseTo(o.y, 3);
});

test('a dash into a branch breaks it and goes on', async () => {
  const h = await startHarness();
  const p = h.state.player;
  const b = lonely(h.state, 'branch', 20, tuning.DASH_DISTANCE);
  const startX = b.x - 12;
  p.x = startX;
  p.y = b.y;
  p.facingX = 1;
  p.facingY = 0;
  h.advance(0.1);
  expect(h.debug.obstacles().map((d) => d.id)).toContain(b.id);
  h.tap(1, 100, 500);
  h.advance(0.1);
  h.touchDown(2, 100, 500);
  h.advance(0.5);
  h.touchUp(2, 100, 500);
  expect(h.state.broken).toContain(b.id);
  expect(h.debug.obstacles().map((d) => d.id)).not.toContain(b.id);
  expect(p.x).toBeCloseTo(startX + tuning.DASH_DISTANCE, 3);
  expect(p.y).toBeCloseTo(b.y, 3);
});
