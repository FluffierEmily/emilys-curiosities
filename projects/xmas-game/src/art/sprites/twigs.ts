import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The twigs are 1 pixel thin, so they have a dark side below in place of the outline of the
// other sprites: an outline would close the gaps between them and turn the bunch into a log.

/** A small bunch of fallen twigs that cross each other, with a little snow on the tips. The anchor is the
 * middle of its base. */
export const TWIGS: Sprite = {
  rows: [
    '......W...s..',
    '..W...B..sb..',
    '..bBB.B.sbsW.',
    'WWBbbBssbsbb.',
    'bbbBBsbbbb...',
    '...ssbbBBBBBB',
    '.ssbbB.bbBbbb',
    '.bb..b...b...',
  ],
  palette: SPRITE_KEY,
  anchorX: 6,
  anchorY: 6,
};

/** A small bunch of bare twigs that the sea has washed pale. The anchor is the middle of its base. */
export const DRIFTWOOD_TWIGS: Sprite = {
  rows: [
    '.........l...',
    '....d...lk...',
    '.dd.kd.lk....',
    '.kkddkdk..ddd',
    '...kdlddddkkk',
    'ddddlkkdkk...',
    'kkklk..kdkdd.',
    '...k....k.kk.',
  ],
  palette: { l: 0xd8ccb8, d: 0xb5a690, k: 0x5f5342 },
  anchorX: 6,
  anchorY: 6,
};
