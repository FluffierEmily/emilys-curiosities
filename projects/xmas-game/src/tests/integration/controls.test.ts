import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { CURL_BUTTON, STICK } from '../../engine/draw';
import { MOUSE_AIM_MS } from '../../engine/input';
import { tuning } from '../../game';
import { random } from '../../game/random';
import { type Harness, LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// Mechanic 2: the aim joystick sets the direction of her throws.
test('a thumb on the right half throws the way it slides, with no snowman to aim at', async () => {
  const h = await startHarness();
  h.touchDown(1, 300, 500);
  h.advance(0.25);
  // A thumb that has not slid gives no aim, and with no snowman she does not throw.
  expect(h.debug.sticks().aim).toEqual({ x: 300, y: 500 });
  expect(h.state.snowballs).toHaveLength(0);

  h.touchMove(1, 300, 450);
  h.advance(0.1);
  expect(h.state.snowballs).toHaveLength(1);
  expect(h.state.player.throwX).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(-1, 5);
  expect(h.state.snowballs[0].vy).toBeLessThan(0);

  // Sliding left turns the next throw left.
  h.touchMove(1, 250, 500);
  h.advance(0.5);
  expect(h.state.player.throwX).toBeCloseTo(-1, 5);
  expect(h.state.player.throwY).toBeCloseTo(0, 5);
  // Aiming never moves her.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  h.touchUp(1, 250, 500);
  h.advance(0.1);
  expect(h.debug.sticks().aim).toBeNull();
  expect(h.debug.input()).toMatchObject({ aimX: 0, aimY: 0 });
});

// Mechanic 6: the mouse aims, and the aim returns to the nearest snowman when it rests.
test('a mouse move aims her throws, and a resting mouse gives the aim back to the nearest snowman', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.placeSnowman(0, 80);
  // With no aim she throws at the snowman below her.
  h.advance(0.1);
  expect(h.state.player.throwY).toBeCloseTo(1, 5);

  const c = h.center();
  h.mouseMove(c.x + 200, c.y);
  h.advance(0.5);
  expect(h.debug.input().aimX).toBeCloseTo(1, 5);
  expect(h.debug.input().aimY).toBeCloseTo(0, 5);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);
  expect(h.state.player.throwY).toBeCloseTo(0, 5);
  // The mouse only aims: she does not move.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  // A mouse that rests stops aiming, and the next throw goes to the snowman again.
  h.advance(MOUSE_AIM_MS / 1000 + 0.6);
  expect(h.debug.input()).toMatchObject({ aimX: 0, aimY: 0 });
  expect(h.state.player.throwX).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(1, 5);
});

// Mechanic 1: the move joystick moves her.
test('a thumb on the left half moves her the way it slides, at full speed past the stick radius', async () => {
  const h = await startHarness();
  h.touchDown(1, 100, 500);
  h.advance(0.25);
  // Still where it went down: she stands.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  expect(h.debug.sticks().move).toEqual({ x: 100, y: 500 });

  h.touchMove(1, 160, 500);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(h.state.player.y).toBeCloseTo(0, 5);

  // The same thumb slides up: she turns and walks up the screen.
  const x = h.state.player.x;
  h.touchMove(1, 100, 440);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.state.player.y).toBeCloseTo(-tuning.PLAYER_SPEED, 0);

  // Lifting the thumb stops her.
  h.touchUp(1, 100, 440);
  h.advance(0.1);
  const at = { x: h.state.player.x, y: h.state.player.y };
  h.advance(0.5);
  expect({ x: h.state.player.x, y: h.state.player.y }).toEqual(at);
  expect(h.debug.sticks().move).toBeNull();
});

// Mechanic 5: the curl. Hold the button to charge, release to push snowmen away.
test('holding the curl button curls her up and charges; releasing it pushes a close snowman away', async () => {
  const h = await startHarness();
  const snowman = h.placeSnowman(20, 0);
  const button = h.curlButton();
  h.touchDown(1, button.x, button.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(true);
  // The button's touch is not a joystick.
  expect(h.debug.sticks().move).toBeNull();

  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBeCloseTo(0.5 + STEP / tuning.CURL_CHARGE_TIME, 1);
  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBe(1);
  // While she charges, she stays put and the snowman walks up to her.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  const touching = h.state.player.radius + snowman.radius;
  expect(snowman.x).toBeCloseTo(touching, 2);

  h.touchUp(1, button.x, button.y);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.player.curlCharge).toBe(0);
  expect(h.state.player.burstRadius).toBe(tuning.CURL_BURST_RADIUS_MAX);
  // A full charge pushes it the full force; it then walks back for one step.
  const pushed = touching + tuning.CURL_BURST_FORCE_MAX - h.state.enemySpeed * STEP;
  expect(snowman.x).toBeCloseTo(pushed, 2);
  expect(snowman.y).toBeCloseTo(0, 5);
});

// M3: a puddle of AC fluid slows her walk.
test('inside a puddle she covers the puddle share of the distance that she covers outside it', async () => {
  const h = await startHarness();
  const p = h.state.player;
  let x0 = p.x;
  h.walk(1, 0, 0.3);
  const outside = p.x - x0;
  expect(outside).toBeGreaterThan(0);

  // A puddle that she stays inside for the whole walk.
  h.state.zones.push({
    id: h.state.nextId++,
    kind: 'puddle',
    x: p.x + outside / 2,
    y: p.y,
    radius: tuning.PUDDLE_RADIUS,
    warn: 0,
    life: tuning.PUDDLE_LIFE,
  });
  x0 = p.x;
  h.walk(1, 0, 0.3);
  expect((p.x - x0) / outside).toBeCloseTo(tuning.PUDDLE_SLOW, 3);
});

// M3: a shot that an elf threw hurts her, unless she dashes through it.
test('a dash through a shot takes no damage, and a shot that she walks into takes its damage', async () => {
  const h = await startHarness();
  const p = h.state.player;
  const placeShot = (dy: number) =>
    h.state.shots.push({
      id: h.state.nextId++,
      x: p.x,
      y: p.y + dy,
      radius: tuning.SHOT_RADIUS,
      kind: 'ornament',
      vx: 0,
      vy: 0,
      damage: tuning.SHOT_DAMAGE,
      life: tuning.SHOT_LIFETIME,
    });
  // She faces down the screen at the start; a double tap dashes her through the shot.
  placeShot(tuning.DASH_DISTANCE / 2);
  h.tap(1, 100, 500);
  h.advance(0.1);
  h.touchDown(2, 100, 500);
  h.advance(0.3);
  h.touchUp(2, 100, 500);
  // She is past the shot, and walks on.
  expect(p.y).toBeGreaterThan(tuning.DASH_DISTANCE);
  expect(p.health).toBe(p.maxHealth);
  expect(h.state.shots).toHaveLength(1);

  placeShot(12);
  h.walk(0, 1, 0.5);
  expect(p.health).toBeCloseTo(p.maxHealth - tuning.SHOT_DAMAGE, 5);
  expect(h.state.shots).toHaveLength(1);
});

// Mechanic 12: a defeated snowman drops a healing treat, she walks over it, and her health rises.
/** Places a weak snowman, sets the random state so that the drop roll succeeds, and lets her snowballs defeat it. */
async function dropTreat(h: Harness): Promise<void> {
  h.placeSnowman(0, 30, 1);
  h.rigRandom((s) => random(s) < tuning.TREAT_CHANCE_PER_HEALTH);
  while (h.state.defeated === 0 && h.state.time < 5) h.advance(1 / 60);
  expect(h.state.defeated).toBe(1);
}

test('a defeated snowman drops a treat, and the magnet brings it to her and heals her', async () => {
  const h = await startHarness();
  h.state.player.health = 50;
  await dropTreat(h);
  const t = h.state.treats[0];
  expect(Math.hypot(t.x - h.state.player.x, t.y - h.state.player.y)).toBeGreaterThan(tuning.TREAT_RADIUS + h.state.player.radius);
  expect(h.debug.state()).toMatchObject({ health: 50, treats: 1 });

  h.advance(0.5);
  expect(h.debug.state()).toMatchObject({ health: 50 + tuning.TREAT_HEAL, treats: 0 });
});

test('two treats on her in one step: the one that fills her health is taken and the other stays', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth - 3;
  h.placeTreat(h.state.player.x, h.state.player.y);
  h.placeTreat(h.state.player.x, h.state.player.y);
  h.advance(1 / 60);
  expect(h.state.player.health).toBe(h.state.player.maxHealth);
  expect(h.state.treats).toHaveLength(1);
});

// Mechanic 3: two thumbs at the same time, each works alone.

test('she walks with the left thumb and aims with the right one, and each thumb changes only its own part', async () => {
  const h = await startHarness();
  h.touchDown(1, 100, 500);
  h.touchDown(2, 300, 500);
  h.advance(0.25);
  h.touchMove(1, 160, 500);
  h.touchMove(2, 300, 450);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(h.state.player.y).toBeCloseTo(0, 5);
  expect(h.state.player.throwY).toBeCloseTo(-1, 5);

  // The aim thumb turns right; she keeps walking right at the same speed.
  h.touchMove(2, 350, 500);
  let x = h.state.player.x;
  h.advance(0.5);
  expect(h.state.player.x - x).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);

  // The move thumb turns down; the aim stays right.
  h.touchMove(1, 100, 560);
  x = h.state.player.x;
  h.advance(0.5);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.state.player.y).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(h.state.player.throwX).toBeCloseTo(1, 5);

  // Lifting the move thumb stops her; the aim thumb still aims.
  h.touchUp(1, 100, 560);
  h.advance(0.1);
  const y = h.state.player.y;
  h.advance(0.5);
  expect(h.state.player.y).toBe(y);
  expect(h.debug.input()).toMatchObject({ moveX: 0, moveY: 0, aimX: 1 });
  expect(h.debug.sticks()).toEqual({ move: null, aim: { x: 300, y: 500 } });

  // Lifting the aim thumb leaves no aim.
  h.touchUp(2, 350, 500);
  h.advance(0.1);
  expect(h.debug.sticks()).toEqual({ move: null, aim: null });
});

// Mechanic 7: the keyboard. WASD moves, Space dashes, Shift curls.

test('WASD moves her while the keys are held', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  h.keyDown('KeyD');
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  h.keyUp('KeyD');
  h.keyDown('KeyW');
  h.advance(0.5);
  expect(h.state.player.y).toBeCloseTo(-tuning.PLAYER_SPEED / 2, 0);
  h.keyUp('KeyW');
  const at = [h.state.player.x, h.state.player.y];
  h.advance(0.5);
  expect([h.state.player.x, h.state.player.y]).toEqual(at);
});

test('Space dashes once along her facing, however long it is held', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  // A short step right turns her to face right.
  h.keyDown('KeyD');
  h.advance(STEP);
  h.keyUp('KeyD');
  const x = h.state.player.x;
  h.keyDown('Space');
  h.advance(1);
  expect(h.state.player.dashCharges).toBe(0);
  // One dash, and then she walks on.
  const walked = (1 - tuning.DASH_DURATION) * tuning.PLAYER_SPEED;
  expect(h.state.player.x - x).toBeCloseTo(tuning.DASH_DISTANCE + walked, 5);
  h.keyUp('Space');
});

test('holding Shift curls and charges, and letting go pushes a close snowman away', async () => {
  const h = await startHarness({ screen: LANDSCAPE });
  const snowman = h.placeSnowman(0, -15);
  h.keyDown('ShiftLeft');
  // A held move key does not move her while she is curled.
  h.keyDown('KeyA');
  h.advance(tuning.CURL_CHARGE_TIME + 0.1);
  expect(h.state.player.curled).toBe(true);
  expect(h.state.player.curlCharge).toBe(1);
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  h.keyUp('KeyA');
  h.keyUp('ShiftLeft');
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.player.burstRadius).toBe(tuning.CURL_BURST_RADIUS_MAX);
  const touching = h.state.player.radius + snowman.radius;
  expect(snowman.y).toBeCloseTo(-(touching + tuning.CURL_BURST_FORCE_MAX - h.state.enemySpeed * STEP), 2);
});

// Issue E4: the curl button sits above the move joystick in portrait and in the upper-left
// corner in landscape, and it follows a turn of the screen.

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
  expect(b).toEqual({ x: 14, y: 33, radius: TOUCH_RADIUS });
  expect(b.x - b.radius).toBeGreaterThanOrEqual(1);
  expect(b.y - CURL_BUTTON.radius).toBeGreaterThan(1 + BAR_BOTTOM);
  const css = h.curlButton();
  expect(css.x).toBeCloseTo(-1 / 3 + 14 * SCALE, 5);
  expect(css.y).toBeCloseTo(-1 + 33 * SCALE, 5);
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
  expect(h.debug.curlButton()).toMatchObject({ x: 14, y: 33 });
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
  expect(b).toMatchObject({ x: left + 13, y: 33 });
  expect(b.x - b.radius).toBeGreaterThanOrEqual(left);
  expect(pressCurl(h, h.curlButton().x, h.curlButton().y)).toBe(true);
});

// Mechanic 8: a turn of the screen in the middle of a run keeps the run and the input.

/** Half the view as the game logic gets it: whole units, one less than what shows. */
const halfOf = (s: { viewWidth: number; viewHeight: number }) => ({
  viewHalfW: Math.floor(s.viewWidth / 2) - 1,
  viewHalfH: Math.floor(s.viewHeight / 2) - 1,
});

test('turning to landscape and back keeps the run, and both held thumbs go on working', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  h.touchDown(1, 100, 500);
  h.touchDown(2, 300, 500);
  h.advance(0.25);
  h.touchMove(1, 160, 500);
  h.touchMove(2, 300, 450);
  h.advance(1);
  const before = h.debug.state();
  expect(before.viewHeight).toBeGreaterThan(before.viewWidth);
  // Every step gets half the view, for the hail.
  expect(h.debug.input()).toMatchObject(halfOf(before));

  h.setScreen(LANDSCAPE.width, LANDSCAPE.height);
  const turned = h.debug.state();
  expect(turned).toEqual({ ...before, viewWidth: before.viewHeight, viewHeight: before.viewWidth });
  expect(h.debug.sticks()).toEqual({ move: { x: 100, y: 500 }, aim: { x: 300, y: 500 } });

  // The same thumbs still move her right and aim up.
  h.advance(0.5);
  const after = h.debug.state();
  expect(after.phase).toBe('playing');
  expect(h.debug.input()).toMatchObject(halfOf(after));
  expect(after.time).toBeCloseTo(before.time + 0.5, 5);
  expect(after.playerX - before.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
  expect(after.throwY).toBeCloseTo(-1, 5);

  // And back to portrait.
  h.setScreen(PORTRAIT.width, PORTRAIT.height);
  h.advance(0.5);
  expect(h.debug.state().playerX - after.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);

  h.touchUp(1, 160, 500);
  h.touchUp(2, 300, 450);
  h.advance(0.1);
  expect(h.debug.sticks()).toEqual({ move: null, aim: null });
});
