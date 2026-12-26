// Fits the view to the screen. No DOM or Pixi, so it is unit-tested directly.
import { tuning } from '../game';

/** The short side of the view the fit aims for, in world units. */
export const TARGET_VIEW_SHORT = 180;

/** Distances in from each edge. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

export interface ViewFit {
  /** View width in world units. */
  width: number;
  /** View height in world units. */
  height: number;
  /** Device pixels per world unit. Always a whole number, so pixels stay crisp. */
  pixels: number;
  /** CSS pixels per world unit. */
  scale: number;
  /**
   * Canvas offset from the screen's top-left corner, CSS px. Negative when the last unit
   * hangs past the edge; positive when the screen is too long and bars fill the ends.
   */
  left: number;
  top: number;
}

/**
 * The view for a `cssW` by `cssH` screen at device pixel ratio `dpr`. It picks the whole
 * number of device pixels per unit that brings the short side closest to
 * `TARGET_VIEW_SHORT`, keeps the short side within `MAX_VIEW_SHORT`, and cuts the long side
 * at `MAX_VIEW_LONG`, centred. The view covers the screen, so a part of the last unit can
 * hang past an edge.
 */
export function fitView(cssW: number, cssH: number, dpr: number): ViewFit {
  const ratio = dpr > 0 && Number.isFinite(dpr) ? dpr : 1;
  if (!(cssW > 0 && cssH > 0) || !Number.isFinite(cssW) || !Number.isFinite(cssH)) {
    return { width: 0, height: 0, pixels: 1, scale: 1 / ratio, left: 0, top: 0 };
  }
  const devW = Math.max(1, Math.round(cssW * ratio));
  const devH = Math.max(1, Math.round(cssH * ratio));
  const devShort = Math.min(devW, devH);
  // The fewest device pixels per unit that keep the short side within the limit.
  const least = Math.max(1, Math.ceil(devShort / tuning.MAX_VIEW_SHORT));
  const below = Math.max(least, Math.floor(devShort / TARGET_VIEW_SHORT));
  const above = below + 1;
  const off = (k: number) => Math.abs(devShort / k - TARGET_VIEW_SHORT);
  const pixels = off(above) < off(below) ? above : below;

  const landscape = devW > devH;
  const width = Math.min(Math.ceil(devW / pixels), landscape ? tuning.MAX_VIEW_LONG : tuning.MAX_VIEW_SHORT);
  const height = Math.min(Math.ceil(devH / pixels), landscape ? tuning.MAX_VIEW_SHORT : tuning.MAX_VIEW_LONG);
  // Offsets in whole device pixels, so the canvas lands on the device pixel grid.
  return {
    width,
    height,
    pixels,
    scale: pixels / ratio,
    left: Math.floor((devW - width * pixels) / 2) / ratio,
    top: Math.floor((devH - height * pixels) / 2) / ratio,
  };
}

/**
 * The screen's safe-area `insets` (CSS px) as whole world units in from each edge of the
 * view. A part of a unit that hangs past the screen counts as unsafe too.
 */
export function safeInsets(fit: ViewFit, cssW: number, cssH: number, insets: Insets): Insets {
  if (!(fit.scale > 0 && fit.width > 0 && fit.height > 0)) return { ...NO_INSETS };
  const units = (css: number, max: number) =>
    Math.min(max, Math.max(0, Math.ceil(css / fit.scale - 1e-6)));
  const viewW = fit.width * fit.scale;
  const viewH = fit.height * fit.scale;
  return {
    top: units(insets.top - fit.top, fit.height),
    left: units(insets.left - fit.left, fit.width),
    right: units(fit.left + viewW - (cssW - insets.right), fit.width),
    bottom: units(fit.top + viewH - (cssH - insets.bottom), fit.height),
  };
}
