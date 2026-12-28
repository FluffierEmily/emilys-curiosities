// The ground of a level at night.
import { LEVEL_SIZE, type ExpandedLevel } from '../../game/levels/level.ts';
import { mix } from '../canvas.ts';
import { eachLit, litColor } from './light.ts';

/** Puts the light of the night on the finished picture of the ground. */
export function litGround(pixels: Int32Array, level: ExpandedLevel): void {
  eachLit(level, (at, light, x, y) => {
    pixels[at] = litColor(pixels[at]!, light, x, y);
  });
  // A candle shines by itself.
  for (const d of level.details) {
    if (d.look !== 'picture' || d.of !== 'candle') continue;
    const at = d.y * LEVEL_SIZE + d.x;
    for (const step of [0, -LEVEL_SIZE]) pixels[at + step] = 0xfff0b8;
    for (const step of [-1, 1, -LEVEL_SIZE - 1, -LEVEL_SIZE + 1, LEVEL_SIZE]) pixels[at + step] = mix(pixels[at + step]!, 0xffb24d, 0.7);
  }
}
