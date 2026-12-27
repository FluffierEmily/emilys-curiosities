// @vitest-environment node
import { EFFECT_ART } from '../../art/effects/index';
import { ITEM_SPRITES } from '../../art/item-icons';
import { ITEM_ART } from '../../art/items/index';
import { spriteProblems } from '../../art/sprite';
import type { Sprite } from '../../art/sprite';
import { SPRITES } from '../../art/sprites/index';
import { PLAYER_TURNS } from '../../art/sprites/player';

function problemsOf(sprites: Record<string, Sprite>): string[] {
  return Object.entries(sprites).flatMap(([name, sprite]) =>
    spriteProblems(sprite).map((problem) => `${name}: ${problem}`),
  );
}

test('no sprite has a problem in its data', () => {
  for (const sprites of [SPRITES, ITEM_ART, EFFECT_ART, ITEM_SPRITES]) expect(problemsOf(sprites)).toEqual([]);
});

test('she has 12 turns, and she stands on the same place in each', () => {
  expect(problemsOf(Object.fromEntries(PLAYER_TURNS.entries()))).toEqual([]);
  const frames = PLAYER_TURNS.map((s) => [s.rows[0]!.length, s.rows.length, s.anchorX, s.anchorY]);
  expect(frames).toEqual(Array.from({ length: 12 }, () => [21, 18, 10, 12]));
  expect(new Set(PLAYER_TURNS.map((s) => s.rows.join())).size).toBe(12);
});
