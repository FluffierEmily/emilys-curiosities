import type { Biome } from '../types.ts';
import { DRESDEN } from './dresden.ts';
import { FOREST } from './forest.ts';
import { LAKE } from './lake.ts';
import type { Level } from './level.ts';
import { SANDY_HOOK } from './sandy-hook.ts';
import { SUBURB } from './suburb.ts';

/** The level of each biome. */
export const LEVELS: Record<Biome, Level> = {
  forest: FOREST,
  lake: LAKE,
  dresden: DRESDEN,
  sandyHook: SANDY_HOOK,
  suburb: SUBURB,
};
