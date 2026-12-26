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

test('no sprite of the index has a problem in its data', () => {
  expect(problemsOf(SPRITES)).toEqual([]);
});

test('no item sprite of the art track has a problem in its data', () => {
  expect(problemsOf(ITEM_ART)).toEqual([]);
});

test('no effect sprite has a problem in its data', () => {
  expect(problemsOf(EFFECT_ART)).toEqual([]);
});

test('each item sprite of the art track is 32 by 32 pixels', () => {
  const sizes = Object.entries(ITEM_ART).map(([name, sprite]) => [
    name,
    sprite.rows.length,
    ...new Set(sprite.rows.map((row) => row.length)),
  ]);
  expect(sizes).toEqual([
    ['mocha', 32, 32],
    ['kaiserschmarrn', 32, 32],
    ['necklace', 32, 32],
    ['rickyBlue', 32, 32],
    ['mate', 32, 32],
    ['matcha', 32, 32],
    ['sprouts', 32, 32],
    ['merci', 32, 32],
    ['weights', 32, 32],
    ['salad', 32, 32],
    ['moro', 32, 32],
    ['tostones', 32, 32],
    ['pjs', 32, 32],
    ['airFryer', 32, 32],
    ['razor', 32, 32],
    ['lintRoller', 32, 32],
  ]);
});

test('no picture of an item in the album has a problem in its data', () => {
  expect(problemsOf(ITEM_SPRITES)).toEqual([]);
});

test('she has 12 turns, and she stands on the same place in each', () => {
  expect(problemsOf(Object.fromEntries(PLAYER_TURNS.entries()))).toEqual([]);
  const frames = PLAYER_TURNS.map((s) => [s.rows[0]!.length, s.rows.length, s.anchorX, s.anchorY]);
  expect(frames).toEqual(Array.from({ length: 12 }, () => [21, 18, 10, 12]));
  expect(new Set(PLAYER_TURNS.map((s) => s.rows.join())).size).toBe(12);
});
