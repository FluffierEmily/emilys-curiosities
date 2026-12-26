// Issue E4: the curl button sits above the move joystick in portrait and in the upper-left
// corner in landscape, and it follows a turn of the screen.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { CURL_BUTTON, STICK } from '../../engine/draw';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

const TOUCH_RADIUS = CURL_BUTTON.radius + CURL_BUTTON.reach;
/** The health bar's bottom edge, world units from the safe top. */
const BAR_BOTTOM = 4 + 6;
// At 390 by 844 CSS px and 3 device px per CSS px, a world unit is 7/3 CSS px. The canvas
// hangs 1 CSS px past the left edge and 1/3 px past the top and bottom, so the safe area
// starts one unit in from the left and ends one unit up from the bottom. In landscape it
// hangs 1/3 px past the left and 1 px past the top and bottom.
const SCALE = 7 / 3;

/** Holds the button for one step and says whether she curled, then lets go. */
function pressCurl(h: Harness, x: number, y: number): boolean {
  h.touchDown(9, x, y);
  h.advance(STEP);
  const curled = h.state.player.curled;
  h.touchUp(9, x, y);
  h.advance(STEP);
  return curled;
}

test('in portrait it sits above the move joystick, clear of its base, and wins over the left half', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  const { viewWidth, viewHeight } = h.debug.state();
  const b = h.debug.curlButton();
  const stickY = viewHeight - 1 - STICK.bottom;
  expect(b).toEqual({ x: 29, y: 298, radius: TOUCH_RADIUS });
  expect(b.x).toBe(1 + STICK.side);
  expect(b.y + b.radius).toBeLessThan(stickY - STICK.base);
  // In the lower half, inside the screen.
  expect(b.y).toBeGreaterThan(viewHeight / 2);
  expect(b.x - b.radius).toBeGreaterThanOrEqual(1);
  expect(b.x + b.radius).toBeLessThan(viewWidth / 2);

  const css = h.curlButton();
  expect(css.x).toBeCloseTo(-1 + 29 * SCALE, 5);
  expect(css.y).toBeCloseTo(-1 / 3 + 298 * SCALE, 5);
  expect(css.radius).toBeCloseTo(13 * SCALE, 5);
  expect(pressCurl(h, css.x, css.y)).toBe(true);
  expect(h.debug.sticks().move).toBeNull();
  // The edge of its touch area still curls; just past it is the move joystick.
  expect(pressCurl(h, css.x, css.y - css.radius + 1)).toBe(true);
  h.touchDown(1, css.x, css.y - css.radius - 2);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.debug.sticks().move).not.toBeNull();
});

test('in landscape it sits in the upper-left corner, below the health bar', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  const b = h.debug.curlButton();
  expect(b).toEqual({ x: 14, y: 24, radius: TOUCH_RADIUS });
  expect(b.x - b.radius).toBeGreaterThanOrEqual(1);
  expect(b.y - CURL_BUTTON.radius).toBeGreaterThan(1 + BAR_BOTTOM);
  const css = h.curlButton();
  expect(css.x).toBeCloseTo(-1 / 3 + 14 * SCALE, 5);
  expect(css.y).toBeCloseTo(-1 + 24 * SCALE, 5);
  expect(pressCurl(h, css.x, css.y)).toBe(true);
});

test('a turn in the middle of a run moves it, and its touch area moves with it', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.advance(1);
  const corner = h.curlButton();
  h.setScreen(PORTRAIT.width, PORTRAIT.height);
  expect(h.debug.curlButton()).toMatchObject({ x: 29, y: 298 });
  const above = h.curlButton();
  // The old corner place is now the move joystick.
  h.touchDown(1, corner.x, corner.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.debug.sticks().move).not.toBeNull();
  h.touchUp(1, corner.x, corner.y);
  expect(pressCurl(h, above.x, above.y)).toBe(true);

  // A curl held through a turn stays held, and the button goes back to the corner.
  h.touchDown(2, above.x, above.y);
  h.advance(0.2);
  h.setScreen(LANDSCAPE.width, LANDSCAPE.height);
  expect(h.debug.curlButton()).toMatchObject({ x: 14, y: 24 });
  h.advance(0.2);
  expect(h.state.player.curled).toBe(true);
  h.touchUp(2, above.x, above.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.phase).toBe('playing');
});

test('it stays inside the safe area in both orientations', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  h.setSafeArea({ top: 47, bottom: 34 });
  // The home bar and the 1/3 px that hangs past the bottom make 15 units.
  const bottom = Math.ceil((34 + 1 / 3) / SCALE);
  expect(bottom).toBe(15);
  const { viewHeight } = h.debug.state();
  let b = h.debug.curlButton();
  expect(b.y).toBe(299 - bottom);
  expect(b.y + b.radius).toBeLessThan(viewHeight - bottom - STICK.bottom - STICK.base);
  expect(pressCurl(h, h.curlButton().x, h.curlButton().y)).toBe(true);

  h.setScreen(LANDSCAPE.width, LANDSCAPE.height);
  h.setSafeArea({ left: 47, bottom: 21 });
  const left = Math.ceil((47 + 1 / 3) / SCALE);
  b = h.debug.curlButton();
  expect(b).toMatchObject({ x: left + 13, y: 24 });
  expect(b.x - b.radius).toBeGreaterThanOrEqual(left);
  expect(pressCurl(h, h.curlButton().x, h.curlButton().y)).toBe(true);
});
