// @vitest-environment node
import { BUILDING_ART } from '../../art/buildings/index.ts';
import { artRects, createArt, rect } from '../../art/canvas.ts';
import { LEVELS } from '../../game/levels/index.ts';
import type { PartKind } from '../../game/types.ts';

/** Each size that the levels use for a kind, once. */
function sizesOf(kind: PartKind) {
  const sizes = Object.values(LEVELS)
    .flatMap((level) => level.parts)
    .filter((p) => p.kind === kind)
    .map((p) => ({ w: Math.round(p.halfW * 2), d: Math.round(p.halfH * 2), rise: Math.round(p.rise), style: p.style }));
  return [...new Map(sizes.map((s) => [`${s.w} ${s.d} ${s.rise} ${s.style}`, s])).values()];
}

describe('the drawings of the buildings', () => {
  it.each(Object.entries(BUILDING_ART))('draws %s at every size of the levels', (kind, draw) => {
    for (const size of sizesOf(kind as PartKind)) {
      const art = draw(size);
      expect([art.width, art.height]).toEqual([size.w, size.d + size.rise]);
      const rects = artRects(art);
      expect(rects.length).toBeGreaterThan(0);
      const copy = createArt(art.width, art.height);
      for (const r of rects) rect(copy, r.x, r.y, r.width, r.height, r.color);
      // Buffers compare fast; a deep equality of a large array does not.
      expect(Buffer.from(copy.pixels.buffer).equals(Buffer.from(art.pixels.buffer))).toBe(true);
    }
  });
});
