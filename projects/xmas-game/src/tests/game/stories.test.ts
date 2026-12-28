// @vitest-environment node
import { LEVELS } from '../../game/levels/index.ts';
import { expandLevel } from '../../game/levels/level.ts';

// The trees and the boulders of a region stand where chance puts them, so a change of one region can
// drop a rock on a trail that somebody walked. A story whose steps go through a rock makes no sense.
it.each(Object.values(LEVELS).map((l) => [l.biome, expandLevel(l)] as const))('no story of %s runs into a boulder or a tree', (_name, level) => {
  const solids = level.obstacles.filter((o) => o.kind !== 'branch');
  const inside = (x: number, y: number, extra = 0, kinds = solids) => kinds.some((o) => Math.hypot(o.x - x, o.y - y) < o.radius + extra);
  const boulders = solids.filter((o) => o.kind === 'low');
  const wrong: string[] = [];
  for (const d of level.details) {
    // Oil lies under the cars that lose it.
    if (d.look === 'picture' && d.of !== 'oil' && inside(d.x, d.y, 2)) wrong.push(`${d.of} at ${d.x}, ${d.y}`);
    if (d.look !== 'prints' && d.look !== 'groove') continue;
    for (let i = 0; i + 1 < d.points.length; i++) {
      const [[ax, ay], [bx, by]] = [d.points[i]!, d.points[i + 1]!];
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 2);
      for (let k = 0; k <= steps; k++) {
        const [x, y] = [ax + ((bx - ax) * k) / steps, ay + ((by - ay) * k) / steps];
        if (inside(x, y, 0, boulders)) wrong.push(`${d.look} at ${Math.round(x)}, ${Math.round(y)}`);
      }
    }
  }
  expect(wrong).toEqual([]);
});
