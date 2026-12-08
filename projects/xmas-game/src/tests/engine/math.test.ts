import { textPixels } from '../../engine/font';
import { fitScale, formatTime, keysToVector, knobOffset, mod, stickVector } from '../../engine/math';

describe('fitScale', () => {
  test('fits the narrower side and snaps to whole device pixels', () => {
    // iPhone-sized: 390 by 844 CSS px at 3x is 6.5 device px per base px, snapped to 6.
    expect(fitScale(390, 844, 3)).toBeCloseTo(2);
    // 1080p desktop at 1x: limited by height, 3.375 snaps to 3.
    expect(fitScale(1920, 1080, 1)).toBe(3);
  });

  test('keeps the exact fit when snapping would shrink it by more than 20%', () => {
    expect(fitScale(342, 1000, 1)).toBeCloseTo(1.9);
    expect(fitScale(90, 160, 1)).toBe(0.5);
  });

  test('keeps the aspect ratio', () => {
    const s = fitScale(500, 500, 1);
    expect(320 * s).toBeLessThanOrEqual(500);
    expect(180 * s).toBeLessThanOrEqual(500);
  });

  test('returns 0 for an empty area and treats a bad ratio as 1', () => {
    expect(fitScale(0, 500, 1)).toBe(0);
    expect(fitScale(360, 640, Number.NaN)).toBe(2);
  });
});

describe('stickVector', () => {
  test('is zero inside the dead zone', () => {
    expect(stickVector(0, 0, 40)).toEqual({ x: 0, y: 0 });
    expect(stickVector(5, 0, 40)).toEqual({ x: 0, y: 0 });
  });

  test('reaches length 1 at the radius and stays there beyond it', () => {
    const at = stickVector(0, -40, 40);
    expect(at.x).toBeCloseTo(0);
    expect(at.y).toBeCloseTo(-1);
    const past = stickVector(300, 400, 40);
    expect(Math.hypot(past.x, past.y)).toBeCloseTo(1);
    expect(past.x / past.y).toBeCloseTo(0.75);
  });

  test('grows between the dead zone and the radius', () => {
    const half = stickVector(20, 0, 40);
    expect(half.x).toBeGreaterThan(0.3);
    expect(half.x).toBeLessThan(0.5);
  });
});

test('knobOffset clamps to the radius', () => {
  expect(knobOffset(20, 0, 40)).toEqual({ x: 0.5, y: 0 });
  const far = knobOffset(0, 400, 40);
  expect(far.x).toBeCloseTo(0);
  expect(far.y).toBeCloseTo(1);
  expect(knobOffset(0, 0, 40)).toEqual({ x: 0, y: 0 });
});

test('keysToVector combines WASD and arrows with unit diagonals', () => {
  expect(keysToVector(new Set())).toEqual({ x: 0, y: 0 });
  expect(keysToVector(new Set(['KeyW']))).toEqual({ x: 0, y: -1 });
  expect(keysToVector(new Set(['ArrowRight', 'KeyD']))).toEqual({ x: 1, y: 0 });
  expect(keysToVector(new Set(['KeyA', 'KeyD']))).toEqual({ x: 0, y: 0 });
  const diag = keysToVector(new Set(['ArrowDown', 'KeyA']));
  expect(diag.x).toBeCloseTo(-Math.SQRT1_2);
  expect(diag.y).toBeCloseTo(Math.SQRT1_2);
});

test('formatTime shows m:ss', () => {
  expect(formatTime(0)).toBe('0:00');
  expect(formatTime(9.99)).toBe('0:09');
  expect(formatTime(125.7)).toBe('2:05');
  expect(formatTime(600)).toBe('10:00');
  expect(formatTime(-3)).toBe('0:00');
  expect(formatTime(Number.NaN)).toBe('0:00');
});

test('mod stays positive', () => {
  expect(mod(-1, 48)).toBe(47);
  expect(mod(96, 48)).toBe(0);
});

test('textPixels lays out glyphs with 1 pixel between them', () => {
  const one = textPixels('1');
  expect(one.width).toBe(3);
  const time = textPixels('0:00');
  expect(time.width).toBe(3 + 1 + 1 + 1 + 3 + 1 + 3);
  expect(time.pixels).toContainEqual([4, 1]);
  expect(textPixels('x').pixels).toEqual([]);
});
