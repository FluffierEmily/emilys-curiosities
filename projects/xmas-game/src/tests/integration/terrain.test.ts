// The obstacles of the level stop her walk, and a dash breaks a branch and goes on.
import { vi } from 'vitest';
import { levelOf, tuning, type GameState, type Obstacle, type ObstacleKind } from '../../game';
import { partDistance, wrapDistance } from '../../game/levels/level';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/**
 * The obstacle of `kind` in the level that stands farthest from every other obstacle and every part,
 * with room for the stretch from `before` units left of its base to `after` units right of it.
 */
function lonely(state: GameState, kind: ObstacleKind, before: number, after: number): Obstacle {
  const level = levelOf(state);
  const room = Math.max(before, after) + 2 * tuning.LOW_RADIUS;
  let best: Obstacle | null = null;
  let bestGap = room;
  for (const o of level.obstacles) {
    if (o.kind !== kind) continue;
    let gap = Infinity;
    for (const d of level.obstacles) if (d !== o) gap = Math.min(gap, wrapDistance(o.x, o.y, d.x, d.y));
    for (const p of level.parts) gap = Math.min(gap, partDistance(p, o.x, o.y));
    if (gap > bestGap) {
      bestGap = gap;
      best = o;
    }
  }
  if (!best) throw new Error(`no lonely ${kind} in the level`);
  return best;
}

test('a dash into a branch breaks it and goes on', async () => {
  const h = await startHarness({ level: true });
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
  // After the dash she walks on.
  const walked = (0.5 - tuning.DASH_DURATION) * tuning.PLAYER_SPEED;
  expect(p.x).toBeGreaterThan(startX + tuning.DASH_DISTANCE);
  expect(p.x).toBeLessThanOrEqual(startX + tuning.DASH_DISTANCE + walked + 1e-6);
  expect(p.y).toBeCloseTo(b.y, 3);
});
