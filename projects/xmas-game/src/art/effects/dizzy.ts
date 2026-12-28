import { EFFECT_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The confusion of a dazed enemy: three stars that circle over its head. A star is large in front
// and small behind. The frames turn the ring by a third, after which it looks the same again, so
// that they repeat without a jump. The anchor is the middle of the ring.

const FRAMES = 8;
const STARS = 3;
/** Half the width and half the height of the ring. */
const RING = { x: 9, y: 3 };
const WIDTH = 25;
const HEIGHT = 13;

const NEAR = [
  '...o...',
  '..oyo..',
  'oooyooo',
  'oyyWGGo',
  '.oGGGo.',
  'oGGoGGo',
  'ooo.ooo',
];
const FAR = ['..o..', '.oGo.', 'oGGGo', '.oGo.', '..o..'];

function frame(index: number): Sprite {
  const rows = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('.'));
  const anchorX = (WIDTH - 1) / 2;
  const anchorY = (HEIGHT - 1) / 2;
  const stars = Array.from({ length: STARS }, (_, i) => ((i + index / FRAMES) / STARS) * Math.PI * 2);
  // Those behind first, so that one in front covers them.
  stars.sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of stars) {
    const star = Math.sin(a) > -0.3 ? NEAR : FAR;
    const half = (star.length - 1) / 2;
    const left = Math.round(anchorX + Math.cos(a) * RING.x) - half;
    const top = Math.round(anchorY + Math.sin(a) * RING.y) - half;
    star.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== '.') rows[top + y]![left + x] = ch;
    }));
  }
  return { rows: rows.map((row) => row.join('')), palette: EFFECT_KEY, anchorX, anchorY };
}

export const DIZZY: readonly Sprite[] = Array.from({ length: FRAMES }, (_, i) => frame(i));
