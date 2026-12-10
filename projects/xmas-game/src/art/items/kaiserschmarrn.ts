import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * The Kaiserschmarrn as a Christmas market sells it: torn, angular pieces of thick pancake,
 * golden on top and browned at the edges, dusted with powdered sugar, in an open tray of white
 * paper card with a fluted front wall. A wooden fork stands in it, and a dollop of plum compote
 * lies in the front corner.
 * The anchor is the middle of the picture.
 */
export const KAISERSCHMARRN: Sprite = {
  rows: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '......................oo........',
    '.....................omSo.......',
    '.....................omSo.......',
    '.........oooo........omSo.......',
    '........oWWyWo.......omSo.......',
    '.......oyWWyWWGo.....omSo.......',
    '......oWyyWyWGGo....ommSso......',
    '.....oyWyyyGGGGgooooommSso......',
    '.....oGGWGgggBBBoWWyomoSoooooo..',
    '...oooBgWgggBBoGyyWyGgGGgyWyyGo.',
    '..oWyWWyWGobGGWGGgBBbGGWggBBBo..',
    '..oyWyyWGGGogggBBBBBobBBBBBBo...',
    '.oWoGGWGGgggboyyWyyWyoyyWyWyoWo.',
    '.oWwgWgggBBBoooyyWyWyoGWGGgGwWo.',
    '.oWwyWyyWyGoyGGGGGGgoyWyyGGgwWo.',
    '.oWwGGWGGGgbbgGWGGGgbGGuuuUgwWo.',
    '.oWwggggBBBbgggWgBBBbgguUUUgwWo.',
    'oWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWo',
    '.oWWWwWWWwWWWwWWWwWWWwWWWwWwwwo.',
    '..oWWwWWWwWWWwWWWwWWWwWWWwwwwo..',
    '..oWWwWWWwWWWwWWWwWWWwWWWwwwwo..',
    '...oWwWWWwWWWwWWWwWWWwWWwwwwo...',
    '....oooooooooooooooooooooooo....',
    '................................',
    '................................',
    '................................',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
