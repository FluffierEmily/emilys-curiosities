// @vitest-environment node
import type { Graphics } from 'pixi.js';
import { keepGraphics } from '../../engine/pool';

const graphics = (names: string) => [...names] as unknown as Graphics[];
const ids = (...list: number[]) => list.map((id) => ({ id }));

test('each enemy keeps its graphic when others leave or come', () => {
  const pool = graphics('abcde');
  const owners: number[] = [];
  keepGraphics(pool, owners, ids(1, 2, 3, 4));
  // The first dies: nobody else changes, and its graphic is spare.
  keepGraphics(pool, owners, ids(2, 3, 4));
  expect(pool.slice(0, 3)).toEqual(['b', 'c', 'd']);
  // Two leave and three come: no graphic is lost or used twice.
  keepGraphics(pool, owners, ids(4, 7, 8, 9));
  expect(pool[0]).toBe('d');
  expect([...pool].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
});

test('with too few graphics, those that are there keep their order for the caller to add to', () => {
  const pool = graphics('ab');
  const owners = [1, 2];
  keepGraphics(pool, owners, ids(2, 3, 4));
  expect(pool).toEqual(['b', 'a']);
  expect(owners).toEqual([2, 3, 4]);
});
