// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ENEMY_DRAWINGS,
  faceSide,
  lapTag,
  partContext,
  pick,
  PORTAL_BANNER,
  SHOT_DRAWINGS,
  wagonContext,
  ZONE_DRAWINGS,
} from '../../engine/draw';
import { GraphicsContext } from './pixi-stub';
import { missingGlyphs, textPixels } from '../../engine/font';
import type { EnemyKind } from '../../game';

vi.mock('pixi.js', () => import('./pixi-stub'));

test('a kind with no drawing fails loudly instead of drawing nothing', () => {
  expect(() => pick(ENEMY_DRAWINGS, 'krampus' as EnemyKind)).toThrow(/krampus/);
  for (const table of [ENEMY_DRAWINGS, SHOT_DRAWINGS, ZONE_DRAWINGS]) {
    for (const draw of Object.values<(r: number) => unknown>(table)) expect(draw(10)).toBeTruthy();
  }
});

test('she turns only when she moves clearly to one side, and keeps her side while she goes up, down, or stands', () => {
  expect(faceSide(1, -1)).toBe(-1);
  expect(faceSide(-1, 0.9)).toBe(1);
  for (const side of [1, -1]) {
    expect(faceSide(side, 0)).toBe(side);
    expect(faceSide(side, 0.1)).toBe(side);
    expect(faceSide(side, -0.1)).toBe(side);
  }
});

test('every stage and portal banner has its glyphs and fits a portrait view 167 units wide', () => {
  const lines = [...Object.values(BIOME_NAMES), lapTag(1), lapTag(99), PORTAL_BANNER.title, PORTAL_BANNER.tag];
  for (const text of lines) {
    expect(missingGlyphs(text), text).toEqual([]);
    // The banner draws at twice the font size, with 2 units of padding on each side.
    expect(textPixels(text).width * 2 + 4, text).toBeLessThanOrEqual(167);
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
