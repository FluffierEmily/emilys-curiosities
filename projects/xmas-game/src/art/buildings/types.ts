// What a drawing of a building is given, and what it returns.
//
// The front of the building stands on the LOWER edge of the picture and is `rise` tall. The
// roof, seen from above, lies over it and is `d` tall. The picture is `w` wide and `d + rise`
// tall. The base (the ground the building takes) is the lowest `d` rows of the picture.
//
//        <------ w ------>
//   0    +---------------+  ^
//        |     ROOF      |  | d        rows 0 to d - 1
//   d    +---------------+  v    - - - - - - - - - - - - - +
//        |     FRONT     |  | rise     rows d to d+rise-1  | base: the lowest
//        +---------------+  v    - - - - - - - - - - - - - + d rows
//
// The base begins at row `rise`, so it covers part of the front and part of the roof.
// Light comes from the upper left.
import type { PixelArt } from '../canvas.ts';

/** The size of a building in units, which are picture pixels. Whole numbers. */
export interface BuildingSize {
  /** Full width of the base. */
  w: number;
  /** Full depth of the base: the height of the roof in the picture. */
  d: number;
  /** The height of the front. */
  rise: number;
  /** Which of the looks of its kind it has: the lights of a home, the paint of a fence, the figure of a decoration. */
  style?: number;
}

export type BuildingDrawer = (size: BuildingSize) => PixelArt;

/** The first row of the front, which is also the height of the roof. */
export function frontTop(size: BuildingSize): number {
  return size.d;
}

/** The height of the picture. */
export function pictureHeight(size: BuildingSize): number {
  return size.d + size.rise;
}
