// Placeholder shapes, drawn once into shared Pixi graphics contexts. One unit is one base pixel.
import { GraphicsContext } from 'pixi.js';
import { tuning } from '../game';

export const COLORS = {
  snow: 0xe4ecf3,
  speck: 0xc8d5e2,
  drift: 0xf6f9fc,
  outline: 0x2b3440,
  white: 0xffffff,
  hair: 0x16110e,
  skin: 0xd6a072,
  red: 0xd0262b,
  carrot: 0xee8a26,
  healthEmpty: 0x5a6672,
  hurt: 0xff7070,
  /** Tint of a snowman that a snowball just hit. */
  hit: 0xff9a7a,
  /** Dash charge pips. */
  dash: 0x3d8fd6,
  /** Ground shadows. */
  shadow: 0x2b3440,
} as const;

/** Side of one ground pattern tile. */
export const GROUND_TILE = 48;

/**
 * Joystick overlays: centre in from the safe side and bottom edges, and radii, in base pixels.
 * The move stick sits bottom-left and the aim stick mirrors it bottom-right.
 */
export const STICK = { side: 28, bottom: 30, base: 16, knob: 7 } as const;

/** The curl button: radius, and the extra reach of its touch area, in base pixels. */
export const CURL_BUTTON = { radius: 9, reach: 4 } as const;

/** Her, facing right, centred on her body. The scarf tail trails to the left. */
export function playerContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 5, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  // Suit with a dark edge so white reads on snow, and the red shirt at the collar.
  c.rect(-4, -2, 8, 5).fill(COLORS.outline);
  c.rect(-3, -2, 6, 5).fill(COLORS.white);
  c.rect(-1, -2, 2, 2).fill(COLORS.red);
  // Legs and shoes.
  c.rect(-3, 3, 2, 1).fill(COLORS.white);
  c.rect(1, 3, 2, 1).fill(COLORS.white);
  c.rect(-3, 4, 2, 1).fill(COLORS.hair);
  c.rect(1, 4, 2, 1).fill(COLORS.hair);
  // Head: straight black hair around a face.
  c.rect(-3, -9, 6, 3).fill(COLORS.hair);
  c.rect(-3, -6, 1, 2).fill(COLORS.hair);
  c.rect(-2, -7, 4, 3).fill(COLORS.skin);
  c.rect(-1, -6, 1, 1).fill(COLORS.hair);
  c.rect(1, -6, 1, 1).fill(COLORS.hair);
  // Red scarf, with its tail trailing behind.
  c.rect(-3, -4, 6, 2).fill(COLORS.red);
  c.rect(-5, -3, 2, 1).fill(COLORS.red);
  c.rect(-6, -2, 2, 1).fill(COLORS.red);
  return c;
}

/** Her curled up into a ball, the scarf wrapped round. */
export function curledContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 5, 6, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  c.circle(0, 0, 5).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.rect(-3, -5, 6, 3).fill(COLORS.hair);
  c.rect(-4, -1, 8, 2).fill(COLORS.red);
  c.rect(-6, 0, 2, 1).fill(COLORS.red);
  return c;
}

/** A snowman facing right: two balls, coal eyes, a carrot nose. */
export function snowmanContext(): GraphicsContext {
  const c = new GraphicsContext();
  c.ellipse(0, 6, 6, 1.5).fill({ color: COLORS.outline, alpha: 0.15 });
  c.circle(0, 2, 4.5).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.circle(0, -4, 3).fill(COLORS.white).stroke({ width: 1, color: COLORS.outline });
  c.rect(-1, -5, 1, 1).fill(COLORS.hair);
  c.rect(1, -5, 1, 1).fill(COLORS.hair);
  c.rect(1, -4, 3, 1).fill(COLORS.carrot);
  c.rect(0, 1, 1, 1).fill(COLORS.hair);
  c.rect(0, 3, 1, 1).fill(COLORS.hair);
  return c;
}

/** A snowball with a thick dark rim and a ground shadow, so it reads on snow. */
export function snowballContext(radius: number): GraphicsContext {
  return new GraphicsContext()
    .ellipse(0, radius + 2, radius, 1)
    .fill({ color: COLORS.shadow, alpha: 0.25 })
    .circle(0, 0, radius + 1)
    .fill(COLORS.outline)
    .circle(0, 0, radius - 0.5)
    .fill(COLORS.white);
}

/**
 * The snowy ground pattern, big enough to cover the largest view in either orientation when
 * shifted up to one tile left and up. Tile-local positions repeat every `GROUND_TILE`.
 */
export function groundContext(): GraphicsContext {
  const specks: [number, number, number][] = [
    [5, 7, 2],
    [31, 12, 1],
    [19, 29, 1],
    [41, 38, 2],
    [10, 43, 1],
  ];
  const drifts: [number, number][] = [
    [24, 4],
    [3, 24],
  ];
  const c = new GraphicsContext();
  const side = Math.max(tuning.MAX_VIEW_LONG, tuning.MAX_VIEW_SHORT) + GROUND_TILE;
  const eachTile = (draw: (tx: number, ty: number) => void) => {
    for (let ty = 0; ty < side; ty += GROUND_TILE) {
      for (let tx = 0; tx < side; tx += GROUND_TILE) draw(tx, ty);
    }
  };
  eachTile((tx, ty) => {
    for (const [x, y, w] of specks) c.rect(tx + x, ty + y, w, 1);
  });
  c.fill(COLORS.speck);
  eachTile((tx, ty) => {
    for (const [x, y] of drifts) c.rect(tx + x, ty + y, 4, 1).rect(tx + x + 1, ty + y - 1, 2, 1);
  });
  c.fill(COLORS.drift);
  return c;
}

export function stickBaseContext(): GraphicsContext {
  return new GraphicsContext()
    .circle(0, 0, STICK.base)
    .fill({ color: COLORS.outline, alpha: 0.15 })
    .stroke({ width: 1, color: COLORS.outline, alpha: 0.4 });
}

/** The faint ring under the place where a joystick thumb went down. */
export function stickRingContext(): GraphicsContext {
  return new GraphicsContext().circle(0, 0, STICK.knob + 3).stroke({ width: 1, color: COLORS.outline, alpha: 0.3 });
}

export function stickKnobContext(): GraphicsContext {
  return new GraphicsContext()
    .circle(0, 0, STICK.knob)
    .fill({ color: COLORS.white, alpha: 0.85 })
    .stroke({ width: 1, color: COLORS.outline, alpha: 0.6 });
}
