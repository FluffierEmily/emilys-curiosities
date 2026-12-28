// The traces on the ground of a level: who walked where, what they left, and what they built.
import type { Detail, ExpandedLevel } from '../../../game/levels/level.ts';
import type { GroundMap } from '../areas.ts';
import { createPen } from './pen.ts';
import { PICTURES } from './pictures.ts';
import { drawGroove, drawLitter, drawPrints } from './trails.ts';

/** The pictures that lie on the bottom of the shallows. All others lie on dry ground. */
const SUNKEN = new Set(['wreck', 'eelgrass']);

/** Draws the details of a level over its finished ground, in their order. */
export function drawDetails(pixels: Int32Array, level: ExpandedLevel, map: GroundMap): void {
  if (level.details.length === 0) return;
  const dry = createPen(pixels, map);
  const wet = createPen(pixels, map, true);
  // Every tree has dropped a few needles.
  for (const o of level.obstacles) {
    if (o.kind === 'tall' && (o.look === 'tree' || level.biome === 'forest' || level.biome === 'sandyHook')) drawLitter(dry, 'needles', [[o.x, o.y + 1]], 13, 7);
  }
  for (const d of level.details) draw(d);

  function draw(d: Detail): void {
    switch (d.look) {
      case 'prints':
        return drawPrints(dry, d.who, d.points);
      case 'groove':
        return drawGroove(dry, d.by, d.points);
      case 'litter':
        return drawLitter(dry, d.of, d.points, d.spread, d.count);
      case 'picture':
        return PICTURES[d.of](SUNKEN.has(d.of) ? wet : dry, d.x, d.y);
    }
  }
}
