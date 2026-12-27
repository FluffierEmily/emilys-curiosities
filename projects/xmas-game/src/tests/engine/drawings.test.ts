// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ITEM_TAGS,
  lapTag,
  PORTAL_BANNER,
  turnOf,
  turnStep,
} from '../../engine/draw';
import { missingGlyphs, textPixels } from '../../engine/font';
import { ITEMS } from '../../game';

vi.mock('pixi.js', () => import('./pixi-stub'));

test('each of the 12 directions has its drawing, and near the middle between two the last one stays', () => {
  const at = (last: number, degrees: number) => turnOf(last, Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180));
  for (let k = 0; k < 12; k++) {
    expect(at(-1, k * 30)).toBe(k);
    expect(at((k + 5) % 12, k * 30)).toBe(k);
    // 15 degrees is the middle.
    expect(at(k, k * 30 + 18)).toBe(k);
    expect(at(k, k * 30 - 18)).toBe(k);
    expect(at(k, k * 30 + 21)).toBe((k + 1) % 12);
  }
});

test('she turns the short way round', () => {
  expect([turnStep(0, 3), turnStep(0, 10), turnStep(11, 2), turnStep(4, 4)]).toEqual([1, 11, 0, 4]);
});

test('every stage and portal banner has its glyphs and fits a portrait view 167 units wide', () => {
  const lines = [...Object.values(BIOME_NAMES), lapTag(1), lapTag(99), PORTAL_BANNER.title, PORTAL_BANNER.tag];
  const items = [...Object.values(ITEMS).map((i) => i.name.toUpperCase()), ...Object.values(ITEM_TAGS)];
  for (const text of items) expect(missingGlyphs(text), text).toEqual([]);
  for (const text of lines) {
    expect(missingGlyphs(text), text).toEqual([]);
    // The banner draws at twice the font size, with 5 units of padding on each side.
    expect(textPixels(text).width * 2 + 10, text).toBeLessThanOrEqual(167);
  }
});
