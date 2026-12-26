// What a scene of the ending is made of. Pure data: no PixiJS, no React, and no browser, so
// that the cutscene and the render script read the same pictures.
import type { PixelArt } from '../canvas.ts';

/** A picture that takes turns through its frames, with its upper left corner at (x, y) of the scene. */
export interface CutsceneLayer {
  name: string;
  x: number;
  y: number;
  /** The frames all have one size. A layer with one frame stands still. */
  frames: PixelArt[];
  /** The order of the frames, as indexes, one entry for each beat. By default each frame once. */
  order?: number[];
  /** Milliseconds of one beat. */
  beat?: number;
}

/** A soft light on top of the pictures. It flickers when `flicker` is above 0. */
export interface CutsceneLight {
  /** The centre, and half the width and half the height, in scene pixels. */
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  color: number;
  /** Opacity at the centre, 0 to 1. It falls off to 0 at the edge. */
  alpha: number;
  /** How much of the opacity comes and goes, 0 to 1. */
  flicker: number;
}

/** Something that moves in a straight line, from `from` to `to`, while the scene plays its walk. */
export interface CutsceneWalker {
  frames: PixelArt[];
  /** Milliseconds of one frame. */
  beat: number;
  /** The upper left corner at the start and at the end of the walk. */
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface CutsceneArt {
  /** The size of the whole scene in pixels. Every layer lies inside it. */
  width: number;
  height: number;
  /** The pixel that sits in the middle of the screen. */
  centreX: number;
  centreY: number;
  /** From the back to the front. */
  layers: CutsceneLayer[];
  /** Those who walk, over all the layers. */
  walkers: CutsceneWalker[];
  lights: CutsceneLight[];
  /** Boxes in which the engine lets snow fall, such as a window. A box as large as the scene is snow everywhere. */
  snow: { x: number; y: number; width: number; height: number }[];
}
