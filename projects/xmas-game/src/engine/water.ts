// Plays the water: the waves under the see-through water of the ground, and the fountains on it.
import { Container, Sprite, Texture, TilingSprite } from 'pixi.js';
import { FOUNTAIN_FRAMES, FOUNTAIN_SIDE, fountainFrames } from '../art/fountain';
import { TILE } from '../art/ground/tile';
import { WATER } from '../art/ground/waves';
import { LEVEL_SIZE, levelOf, type Biome } from '../game';
import { mod } from './math';
import { pictureTexture, textureOf } from './texture';

/** Frames a second of a fountain. */
const FOUNTAIN_RATE = 9;

export interface Water {
  /** Lies under the ground, held still on the screen. */
  readonly waves: TilingSprite;
  /** Lies in the world, on the ground. */
  readonly fountains: Container;
  /** Shows the water of a biome, from the texels of its frames, and frees the waves of the one before. */
  show(biome: Biome, frames: Uint8Array[]): void;
  /** Moves the water to `time`, in seconds, for a view with its corner at (left, top). */
  update(time: number, left: number, top: number): void;
  destroy(): void;
}

/** `side` is the side of the waves' sprite. */
export function createWater(side: number): Water {
  const waves = new TilingSprite({ width: side, height: side });
  waves.visible = false;
  const fountains = new Container();
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let style = WATER.forest;
  let waveTextures: Texture[] = [];
  let jets: Texture[] = [];
  let spots: { x: number; y: number }[] = [];
  const sprites: Sprite[] = [];

  return {
    waves,
    fountains,
    show(biome, frames) {
      style = WATER[biome];
      const old = waveTextures;
      waveTextures = frames.map((f) => textureOf(f, TILE, TILE));
      waves.visible = waveTextures.length > 0;
      waves.texture = waveTextures[0] ?? Texture.EMPTY;
      for (const t of old) t.destroy(true);
      spots = levelOf({ biome }).fountains;
      if (spots.length > 0 && jets.length === 0) jets = fountainFrames().map(pictureTexture);
      while (sprites.length < spots.length) sprites.push(fountains.addChild(new Sprite(jets[0])));
      sprites.forEach((s, i) => (s.visible = i < spots.length));
    },
    update(time, left, top) {
      const t = calm ? 0 : time;
      if (style && waveTextures.length > 0) {
        waves.texture = waveTextures[Math.floor(t * style.rate) % waveTextures.length]!;
        waves.tilePosition.x = -mod(left - Math.floor(t * style.flow), TILE);
        waves.tilePosition.y = -mod(top, TILE);
      }
      spots.forEach((spot, i) => {
        const s = sprites[i]!;
        // Each fountain is at its own point of the loop.
        s.texture = jets[(Math.floor(t * FOUNTAIN_RATE) + i * 3) % FOUNTAIN_FRAMES]!;
        // The level repeats: the copy that is right of and below the view's corner, or just outside it.
        const from = FOUNTAIN_SIDE / 2;
        s.position.set(left - FOUNTAIN_SIDE + mod(spot.x - from - left + FOUNTAIN_SIDE, LEVEL_SIZE), top - FOUNTAIN_SIDE + mod(spot.y - from - top + FOUNTAIN_SIDE, LEVEL_SIZE));
      });
    },
    destroy() {
      for (const t of [...waveTextures, ...jets]) t.destroy(true);
    },
  };
}
