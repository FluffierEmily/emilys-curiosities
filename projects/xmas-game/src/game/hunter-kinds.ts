import * as T from './tuning';
import type { Biome, EnemyKind, HunterKind, MapHunterKind } from './types';

// Which hunter comes where, and what each kind can pass. No other rules, so that the terrain can read it.

/** The hunters that come on every map: one for each mark in `HUNTER_TIMES`. */
export const HUNTERS: readonly HunterKind[] = ['tinselSnake', 'yuleCat', 'krampus'];

/** The hunters of each map, also one for each mark: a light one, a middle one, and a heavy one. */
export const MAP_HUNTERS: Record<Biome, readonly MapHunterKind[]> = {
  forest: ['rollingWreath', 'nutcracker', 'oldFir'],
  lake: ['icePike', 'fluShot', 'iceResurfacer'],
  dresden: ['finalNotice', 'rubberStamp', 'moravianStar'],
  sandyHook: ['gullThief', 'captainKidd', 'lightKeeper'],
  suburb: ['jumperCables', 'mechanic', 'lemon'],
};

/** Every hunter there is. */
export const ALL_HUNTERS: readonly HunterKind[] = [...HUNTERS, ...Object.values(MAP_HUNTERS).flat()];

/** The mark of a hunter: 0 light, 1 middle, 2 heavy. */
export function hunterMark(kind: HunterKind): number {
  const lists: readonly (readonly HunterKind[])[] = [HUNTERS, ...Object.values(MAP_HUNTERS)];
  return Math.max(...lists.map((list) => list.indexOf(kind)));
}

export function isHunter(kind: EnemyKind): kind is HunterKind {
  return kind in T.HUNTER_HEALTH;
}

const OVER: ReadonlySet<EnemyKind> = new Set<EnemyKind>([
  'yuleCat', 'oldFir', 'icePike', 'fluShot', 'finalNotice', 'rubberStamp', 'moravianStar', 'gullThief', 'captainKidd', 'lightKeeper',
]);

/** It flies, jumps, swims under the ice, is a ghost, or is a tree that the forest lets by: no obstacle, wall, water, hole, or tram holds it. */
export function passesOver(kind: EnemyKind): boolean {
  return OVER.has(kind);
}
