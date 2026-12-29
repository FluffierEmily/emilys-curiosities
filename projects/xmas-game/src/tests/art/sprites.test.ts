// @vitest-environment node
import { DIZZY } from '../../art/effects/dizzy';
import { EFFECT_ART } from '../../art/effects/index';
import { ITEM_SPRITES } from '../../art/item-icons';
import { ITEM_ART } from '../../art/items/index';
import { spriteProblems } from '../../art/sprite';
import type { Sprite } from '../../art/sprite';
import { SPRITES } from '../../art/sprites/index';
import { PLAYER_RUNS, PLAYER_TURNS } from '../../art/sprites/player';

function problemsOf(sprites: Record<string, Sprite>): string[] {
  return Object.entries(sprites).flatMap(([name, sprite]) =>
    spriteProblems(sprite).map((problem) => `${name}: ${problem}`),
  );
}

test('no sprite has a problem in its data', () => {
  for (const sprites of [SPRITES, ITEM_ART, EFFECT_ART, ITEM_SPRITES, Object.fromEntries(DIZZY.entries())]) expect(problemsOf(sprites)).toEqual([]);
});

test('she has 4 turns, and she stands on the same place in each', () => {
  expect(problemsOf(Object.fromEntries(PLAYER_TURNS.entries()))).toEqual([]);
  const frames = PLAYER_TURNS.map((s) => [s.rows[0]!.length, s.rows.length, s.anchorX, s.anchorY]);
  expect(frames).toEqual(Array.from({ length: 4 }, () => [48, 38, 24, 24]));
  expect(new Set(PLAYER_TURNS.map((s) => s.rows.join())).size).toBe(4);
});

test('she has a run for each of her turns, and each frame fits her turns', () => {
  expect(PLAYER_RUNS).toHaveLength(4);
  for (const frames of PLAYER_RUNS) {
    expect(problemsOf(Object.fromEntries(frames.entries()))).toEqual([]);
    expect(frames.map((s) => [s.rows[0]!.length, s.rows.length, s.anchorX, s.anchorY])).toEqual(
      Array.from({ length: 8 }, () => [48, 38, 24, 24]),
    );
    expect(new Set(frames.map((s) => s.rows.join())).size).toBe(8);
  }
});
