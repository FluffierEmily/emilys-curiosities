import type { Sprite } from '../sprite.ts';

// The nails that lie in wait in the suburb. Each stands on its head with the point up, so that it
// reads as a spike. The light comes from the upper left: a bright edge on the left of the steel, a
// dark one on the right, and rust at the foot. The anchor is the middle of the head.

const NAIL_KEY = {
  /** The dark edge. */
  o: 0x1f2630,
  /** The steel, from the shine to the shade. */
  W: 0xffffff,
  L: 0xd5dfe8,
  m: 0x9aa9b8,
  d: 0x5f6e80,
  /** Rust, in the light and in the shade. */
  R: 0xd9743a,
  r: 0x9c4a24,
};
const nail = (rows: string[], anchorX: number): Sprite => ({ rows, palette: NAIL_KEY, anchorX, anchorY: 12 });

export const NAIL_STRAIGHT = nail(
  [
    '....o.....',
    '...oWo....',
    '...oWo....',
    '...oWdo...',
    '...oWdo...',
    '...oWmo...',
    '...oWmo...',
    '...oWmo...',
    '...oLmo...',
    '...oLdo...',
    '.oooRrooo.',
    'oLLmRrmmdo',
    'oddddddddo',
    '.oooooooo.',
  ],
  4,
);

export const NAIL_RIGHT = nail(
  [
    '.......o..',
    '......oWo.',
    '......oWo.',
    '.....oWdo.',
    '.....oWdo.',
    '.....oWmo.',
    '....oWmo..',
    '....oWmo..',
    '....oLmo..',
    '...oLdo...',
    '.oooRrooo.',
    'oLLmRrmmdo',
    'oddddddddo',
    '.oooooooo.',
  ],
  4,
);

export const NAIL_LEFT = nail(
  [
    '..o.......',
    '.oWo......',
    '.oWo......',
    '.oWdo.....',
    '.oWdo.....',
    '.oWmo.....',
    '..oWmo....',
    '..oWmo....',
    '..oLmo....',
    '...oLdo...',
    '.oooRrooo.',
    'oLLmRrmmdo',
    'oddddddddo',
    '.oooooooo.',
  ],
  5,
);

/** An old one: bent, and rusty up to the bend. */
export const NAIL_BENT = nail(
  [
    '........o.',
    '.....ooWo.',
    '....oWWdo.',
    '...oWWdo..',
    '...oWmo...',
    '...oLmo...',
    '...oRmo...',
    '...oRro...',
    '...oLro...',
    '...oRro...',
    '.oooRrooo.',
    'oLRmRrmrdo',
    'oddrrddddo',
    '.oooooooo.',
  ],
  4,
);
