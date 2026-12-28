// @vitest-environment node
import { vi } from 'vitest';
import {
  BIOME_NAMES,
  ENEMY_DRAWINGS,
  ITEM_TAGS,
  lapTag,
  PORTAL_BANNER,
  POWER_BANNERS,
  spriteTop,
  turnOf,
} from '../../engine/draw';
import { missingGlyphs, textPixels } from '../../engine/font';
import { ITEMS } from '../../game';

vi.mock('pixi.js', () => import('./pixi-stub'));

test('every way that she faces snaps to the closest cardinal direction, and near a diagonal the last one stays', () => {
  const at = (last: number, degrees: number) => turnOf(last, Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180));
  for (let turn = 0; turn < 4; turn++) {
    const next = (turn + 1) % 4;
    for (const off of [-40, 0, 40]) {
      expect(at(-1, turn * 90 + off)).toBe(turn);
      expect(at((turn + 2) % 4, turn * 90 + off)).toBe(turn);
    }
    // 45 degrees is the diagonal.
    expect(at(turn, turn * 90 + 48)).toBe(turn);
    expect(at(next, turn * 90 + 42)).toBe(next);
    expect(at(turn, turn * 90 + 51)).toBe(next);
  }
});

test('the head of every enemy that can be dazed is known, so that its stars are over it', () => {
  // A claim form is gone once it hits her.
  const { form: _, ...rest } = ENEMY_DRAWINGS;
  for (const [kind, draw] of Object.entries(rest)) expect(spriteTop(draw()), kind).toBeLessThan(-5);
});

test('every stage, milestone, and portal banner has its glyphs and fits a portrait view 167 units wide', () => {
  const lines = [...Object.values(BIOME_NAMES), lapTag(1), lapTag(99), PORTAL_BANNER.title, PORTAL_BANNER.tag];
  for (const { title, tag } of Object.values(POWER_BANNERS)) lines.push(title, tag);
  const items = [...Object.values(ITEMS).map((i) => i.name.toUpperCase()), ...Object.values(ITEM_TAGS)];
  for (const text of items) expect(missingGlyphs(text), text).toEqual([]);
  for (const text of lines) {
    expect(missingGlyphs(text), text).toEqual([]);
    // The banner draws at twice the font size, with 1 unit of outline on each side.
    expect(textPixels(text).width * 2 + 2, text).toBeLessThanOrEqual(167);
  }
});
