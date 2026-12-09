import { spriteProblems } from '../../art/sprite';
import { SPRITES } from '../../art/sprites/index';

test('no sprite of the index has a problem in its data', () => {
  const problems = Object.entries(SPRITES).flatMap(([name, sprite]) =>
    spriteProblems(sprite).map((problem) => `${name}: ${problem}`),
  );
  expect(problems).toEqual([]);
});
