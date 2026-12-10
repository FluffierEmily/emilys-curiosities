// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ENEMY_DRAWINGS,
  faceSide,
  lapTag,
  pick,
  PORTAL_BANNER,
  SHOT_DRAWINGS,
  ZONE_DRAWINGS,
} from '../../engine/draw';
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
