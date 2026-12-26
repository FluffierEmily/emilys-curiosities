import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The sprouts: a sprouting jar of clear glass, full of homegrown sprouts. The jar leans
 * upside down at an angle, with its mouth down at the left, on a small stand of metal: a
 * tray, and a post that the jar leans on. The lid on the mouth is a mesh, and a drop of
 * water falls from it. The empty end of the jar is see-through.
 * The anchor is the middle of the picture.
 */
export const SPROUTS: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '.................oooo...........',
    '................o.aa.o..........',
    '...............o.a..a.o.........',
    '..............o......a.o........',
    '.............o.a......a.o.......',
    '............o.a..N.....a.o......',
    '...........o.aM.WWW..WWWa.o.....',
    '..........olaMWWNNWWNlMlWao.....',
    '..........oaMMMlWWMllMWWNNo.....',
    '..........oMWWNNWWMNNMWNMMo.....',
    '..........oNMNWWWWWWMlMMlo......',
    '........ooWWWWMMllMMMlNNo.......',
    '.......oDoMNlMllNMWWMMNoo.......',
    '......owwwoWlNNlWWMMlModo.......',
    '......owDwDoNMWWWWMlNoodo.......',
    '.......owwwwoNWWMMlMo.odo.......',
    '........owDwDoWWoooo..odo.......',
    '.........owdddoo......odo.......',
    '.......a..odDdDo......odo.......',
    '.......a...oddo.......odo.......',
    '............oo........odo.......',
    '...oooooooooooooooooooooooooo...',
    '...odddddddddddddddddDDDDDDDo...',
    '...oooooooooooooooooooooooooo...',
    '................................',
    '................................',
    '................................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
