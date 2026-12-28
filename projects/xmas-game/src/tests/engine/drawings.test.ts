// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ITEM_TAGS,
  lapTag,
  PORTAL_BANNER,
  turnOf,
} from '../../engine/draw';
import { missingGlyphs, textPixels } from '../../engine/font';
import { ITEMS } from '../../game';

vi.mock('pixi.js', () => import('./pixi-stub'));

test('every way that she faces snaps to the closest cardinal direction, and near a diagonal the last one stays', () => {
  const at = (last: number, degrees: number) => turnOf(last, Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180));
  for (let side = 0; side < 4; side++) {
    const turn = side * 3;
    const next = (turn + 3) % 12;
    for (const off of [-40, 0, 40]) {
      expect(at(-1, side * 90 + off)).toBe(turn);
      expect(at((turn + 6) % 12, side * 90 + off)).toBe(turn);
    }
    // 45 degrees is the diagonal.
    expect(at(turn, side * 90 + 48)).toBe(turn);
    expect(at(next, side * 90 + 42)).toBe(next);
    expect(at(turn, side * 90 + 51)).toBe(next);
  }
});

test('every stage and portal banner has its glyphs and fits a portrait view 167 units wide', () => {
  const lines = [...Object.values(BIOME_NAMES), lapTag(1), lapTag(99), PORTAL_BANNER.title, PORTAL_BANNER.tag];
  const items = [...Object.values(ITEMS).map((i) => i.name.toUpperCase()), ...Object.values(ITEM_TAGS)];
  for (const text of items) expect(missingGlyphs(text), text).toEqual([]);
  for (const text of lines) {
    expect(missingGlyphs(text), text).toEqual([]);
    // The banner draws at twice the font size, with 1 unit of outline on each side.
    expect(textPixels(text).width * 2 + 2, text).toBeLessThanOrEqual(167);
  }
});
