// @vitest-environment node
import { tuning } from '../../game';
import { fitView, NO_INSETS, safeInsets, type ViewFit } from '../../engine/view';

/** The screen area the canvas covers, CSS px, clipped to the screen. */
function covered(fit: ViewFit, w: number, h: number) {
  const x0 = Math.max(0, fit.left);
  const y0 = Math.max(0, fit.top);
  return {
    w: Math.min(w, fit.left + fit.width * fit.scale) - x0,
    h: Math.min(h, fit.top + fit.height * fit.scale) - y0,
  };
}

describe('fitView', () => {
  test('a tall phone in portrait: 7 device px per unit, the canvas covers the screen', () => {
    // 1170 by 2532 device px: 7 px per unit gives a short side of 167, closer to 180 than 195.
    const fit = fitView(390, 844, 3);
    expect(fit).toMatchObject({ width: 168, height: 362, pixels: 7 });
    expect(fit.scale).toBeCloseTo(7 / 3);
    expect(covered(fit, 390, 844).w).toBeCloseTo(390);
    expect(covered(fit, 390, 844).h).toBeCloseTo(844);
    expect(fit.left).toBeLessThanOrEqual(0);
    expect(fit.top).toBeLessThanOrEqual(0);
  });

  test('a screen longer than the limit gets centred bars at the two ends', () => {
    const fit = fitView(2560, 1080, 1);
    expect(fit).toMatchObject({ width: tuning.MAX_VIEW_LONG, height: 180, pixels: 6, left: 80, top: 0 });
  });

  test('a very small window shows one device pixel per unit', () => {
    expect(fitView(120, 90, 1)).toMatchObject({ width: 120, height: 90, pixels: 1, scale: 1 });
  });

  test('keeps the short side within the limit even when farther from 180', () => {
    // 410 device px: 2 px per unit gives 205, over the limit, so 3 px per unit gives 137.
    expect(fitView(410, 800, 1)).toMatchObject({ width: 137, height: 267, pixels: 3 });
  });

  test('never exceeds the limits and always uses whole device pixels', () => {
    for (const [w, h, r] of [
      [390, 844, 3],
      [412, 915, 2.625],
      [1024, 1366, 2],
      [3840, 2160, 1],
      [5000, 800, 1],
      [300, 300, 1.5],
    ]) {
      const fit = fitView(w, h, r);
      expect(Number.isInteger(fit.pixels)).toBe(true);
      expect(Math.min(fit.width, fit.height)).toBeLessThanOrEqual(tuning.MAX_VIEW_SHORT);
      expect(Math.max(fit.width, fit.height)).toBeLessThanOrEqual(tuning.MAX_VIEW_LONG);
      expect(fit.scale * r).toBeCloseTo(fit.pixels);
    }
  });

  test('returns an empty view for an empty screen and treats a bad ratio as 1', () => {
    expect(fitView(0, 500, 1)).toMatchObject({ width: 0, height: 0 });
    expect(fitView(Number.NaN, 500, 1)).toMatchObject({ width: 0, height: 0 });
    expect(fitView(1920, 1080, Number.NaN)).toMatchObject({ width: 320, height: 180, pixels: 6 });
  });
});

describe('safeInsets', () => {
  test('a landscape notch moves the HUD in by whole units', () => {
    const fit = fitView(844, 390, 3);
    const safe = safeInsets(fit, 844, 390, { top: 0, right: 47, bottom: 21, left: 47 });
    // The canvas hangs 1/3 CSS px past each side, so each side inset is (47 + 1/3) / (7/3), rounded up.
    expect(safe).toEqual({ top: 1, right: 21, bottom: 10, left: 21 });
  });

  test('bars are already safe', () => {
    const fit = fitView(2560, 1080, 1);
    expect(safeInsets(fit, 2560, 1080, { top: 0, right: 40, bottom: 0, left: 40 })).toEqual(NO_INSETS);
  });
});
