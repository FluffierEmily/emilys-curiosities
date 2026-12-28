// A fountain of the Zwinger: the water inside its rim, with a jet in the middle and rings that
// run out to the rim. Pure: no import from the browser.
import { createArt, ellipse, pixel, rect, shade, type PixelArt } from './canvas.ts';

/** The side of the picture. Its centre is the centre of the basin. */
export const FOUNTAIN_SIDE = 30;
export const FOUNTAIN_FRAMES = 8;

const WATER = 0x5a95ca;
const LIGHT = 0xa9cdea;
const FOAM = 0xeaf5fb;
const STONE = 0xa9adb1;
/** Units between two rings. */
const RING = 6;
/** Streams that fall from the top of the jet, to each side. */
const REACH = [4, 8];
const JET = 11;

export function fountainFrames(): PixelArt[] {
  return Array.from({ length: FOUNTAIN_FRAMES }, (_, frame) => {
    const art = createArt(FOUNTAIN_SIDE, FOUNTAIN_SIDE);
    const c = FOUNTAIN_SIDE / 2;
    const t = frame / FOUNTAIN_FRAMES;
    ellipse(art, 0, 0, FOUNTAIN_SIDE, FOUNTAIN_SIDE, (x, y) => {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      const wave = (((r / RING - t) % 1) + 1) % 1;
      // The rings fade toward the rim.
      if (wave < 0.2) return r < 8 ? LIGHT : shade(WATER, 0.22);
      return wave > 0.8 ? shade(WATER, -0.12) : WATER;
    });
    // The foot of the jet, with foam round it.
    ellipse(art, c - 5, c - 2, 10, 6, frame % 2 === 0 ? FOAM : LIGHT);
    ellipse(art, c - 3, c - 2, 6, 4, STONE);
    rect(art, c - 1, c - JET, 2, JET, (x, y) => ((y + frame * 2 + x) % 4 === 0 ? LIGHT : FOAM));
    // Drops fall along two arcs at each side.
    for (const reach of REACH) {
      for (let k = 0; k < 4; k++) {
        const s = (k + t) / 4;
        const x = Math.round(s * reach);
        const y = Math.round(c - JET - 3 * s + (JET + 4) * s * s);
        for (const px of [c - 1 - x, c + x]) {
          pixel(art, px, y, FOAM);
          pixel(art, px, y - 1, LIGHT);
        }
      }
    }
    return art;
  });
}
