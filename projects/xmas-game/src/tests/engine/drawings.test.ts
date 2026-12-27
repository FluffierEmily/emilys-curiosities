// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ENEMY_DRAWINGS,
  ITEM_TAGS,
  lapTag,
  partContext,
  pick,
  PORTAL_BANNER,
  SHOT_DRAWINGS,
  turnOf,
  turnStep,
  wagonContext,
  ZONE_DRAWINGS,
} from '../../engine/draw';
import { GraphicsContext } from './pixi-stub';
import { missingGlyphs, textPixels } from '../../engine/font';
import { ITEMS, type EnemyKind } from '../../game';

vi.mock('pixi.js', () => import('./pixi-stub'));

test('a kind with no drawing fails loudly instead of drawing nothing', () => {
  expect(() => pick(ENEMY_DRAWINGS, 'krampus' as EnemyKind)).toThrow(/krampus/);
  for (const table of [ENEMY_DRAWINGS, SHOT_DRAWINGS, ZONE_DRAWINGS]) {
    for (const draw of Object.values<(r: number) => unknown>(table)) expect(draw(10)).toBeTruthy();
  }
});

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

test('the picture of a building covers its base and its rise, with the front on the lower edge of the base', () => {
  const rects = vi.spyOn(GraphicsContext.prototype, 'rect');
  partContext('cabin', 40, 20, 24);
  const calls = rects.mock.calls as unknown as [number, number, number, number][];
  expect(Math.min(...calls.map(([x]) => x))).toBe(-40);
  expect(Math.min(...calls.map(([, y]) => y))).toBe(-44);
  // The first two rectangles are the shadow on the ground, past the right side and the foot.
  const [foot, side, ...picture] = calls;
  expect(foot![1]).toBe(20);
  expect(side![0]).toBe(40);
  expect(Math.max(...picture.map(([x, , w]) => x + w))).toBe(40);
  expect(Math.max(...picture.map(([, y, , h]) => y + h))).toBe(20);
  // A picture, not the plain box of a few rectangles.
  expect(calls.length).toBeGreaterThan(20);
  rects.mockRestore();
});

test('a wagon leans with the slope of its rails, down to the right for a slope over 0', () => {
  /** The highest unit of the wagon at its left end and at its right end. */
  const ends = (slope: number) => {
    const rects = vi.spyOn(GraphicsContext.prototype, 'rect');
    wagonContext('last', 60, 14, slope);
    const calls = rects.mock.calls as unknown as [number, number, number, number][];
    rects.mockRestore();
    const top = (at: number) => Math.min(...calls.filter(([x, , w]) => x <= at && at < x + w).map(([, y]) => y));
    return [top(-30), top(29)];
  };
  expect(ends(0)).toEqual([-7, -7]);
  const [left, right] = ends(0.125);
  expect(right! - left!).toBeGreaterThanOrEqual(7);
  expect(right! - left!).toBeLessThanOrEqual(8);
});
