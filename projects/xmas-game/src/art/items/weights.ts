import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The weights: one dumbbell of dark metal, seen from the side. At each end, a large plate
 * and a smaller plate outside it. The grip between them has a pattern of small dots.
 * The anchor is the middle of the picture.
 */
export const WEIGHTS: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '.......oooo..........oooo.......',
    '......oDDDDo........oDDDDo......',
    '......owdddo........owdddo......',
    '...ooooddddo........oddddoooo...',
    '..oDDDoDDDDo........oDDDDoDDDo..',
    '..odddoDDDDo........oDDDDodddo..',
    '..odddoDDDDooooooooooDDDDodddo..',
    '..oDDDoDDDDoddddddddoDDDDoDDDo..',
    '..oDDDoDDDDoDkDkDkDkoDDDDoDDDo..',
    '..oDDDoDDDDokDkDkDkDoDDDDoDDDo..',
    '..oDDDokkkkokkkkkkkkokkkkoDDDo..',
    '..okkkokkkkooooooooookkkkokkko..',
    '..okkkokkkko........okkkkokkko..',
    '..okkkokkkko........okkkkokkko..',
    '...ooookkkko........okkkkoooo...',
    '......okkkko........okkkko......',
    '......okkkko........okkkko......',
    '.......oooo..........oooo.......',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
