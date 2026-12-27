// Textures from texels that the code computes, shown with hard pixels.
import { BufferImageSource, Texture } from 'pixi.js';
import { artTexels, type PixelArt } from '../art/canvas';

/** A texture of premultiplied texels. */
export function textureOf(resource: Uint8Array, width: number, height: number): Texture {
  return new Texture({
    source: new BufferImageSource({
      resource,
      width,
      height,
      format: 'rgba8unorm',
      alphaMode: 'premultiplied-alpha',
      scaleMode: 'nearest',
    }),
  });
}

export function pictureTexture(art: PixelArt): Texture {
  return textureOf(artTexels(art), art.width, art.height);
}
