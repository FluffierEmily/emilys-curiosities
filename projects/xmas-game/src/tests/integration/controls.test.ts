import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { HOLD_MS } from '../../engine/input';
import { tuning } from '../../game';
import { random } from '../../game/random';
import { type Harness, LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// Mechanic 1: the move joystick moves her.
test('a thumb anywhere moves her the way it slides, at full speed past the stick radius', async () => {
  const h = await startHarness();
  h.touchDown(1, 300, 500);
  h.advance(0.1);
  // Still where it went down: she stands.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);

  h.touchMove(1, 360, 500);
  expect(h.debug.stick()).toEqual({ x: 300, y: 500 });
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(h.state.player.y).toBeCloseTo(0, 5);

  // The same thumb slides up: she turns and walks up the screen.
  const x = h.state.player.x;
  h.touchMove(1, 300, 440);
  h.advance(1);
  expect(h.state.player.x).toBeCloseTo(x, 5);
  expect(h.state.player.y).toBeCloseTo(-tuning.PLAYER_SPEED, 0);

  // Lifting the thumb stops her.
  h.touchUp(1, 300, 440);
  h.advance(0.1);
  const at = { x: h.state.player.x, y: h.state.player.y };
  h.advance(0.5);
  expect({ x: h.state.player.x, y: h.state.player.y }).toEqual(at);
  expect(h.debug.stick()).toBeNull();
});

// Mechanic 5: the curl. Hold a thumb still to charge, lift it to push snowmen away.
test('a thumb held still curls her up and charges; lifting it pushes a close snowman away', async () => {
  const h = await startHarness();
  const snowman = h.placeSnowman(20, 0);
  h.touchDown(1, 200, 300);
  h.advance(HOLD_MS / 1000 - 2 * STEP);
  expect(h.state.player.curled).toBe(false);
  h.advance(3 * STEP);
  expect(h.state.player.curled).toBe(true);
  expect(h.debug.stick()).toBeNull();

  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBeCloseTo(0.5, 1);
  h.advance(tuning.CURL_CHARGE_TIME / 2);
  expect(h.state.player.curlCharge).toBe(1);
  // While she charges, she stays put and the snowman walks up to her.
  expect([h.state.player.x, h.state.player.y]).toEqual([0, 0]);
  const touching = h.state.player.radius + snowman.radius;
  expect(snowman.x).toBeCloseTo(touching, 2);

  h.touchUp(1, 200, 300);
  h.advance(STEP);
  expect(h.state.player.curled).toBe(false);
  expect(h.state.player.curlCharge).toBe(0);
  expect(h.state.player.burstRadius).toBe(tuning.CURL_BURST_RADIUS_MAX);
  // A full charge pushes it the full force. It is dazed from its touch, so it does not walk back.
  const pushed = touching + tuning.CURL_BURST_FORCE_MAX;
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
  // A flick down dashes her through the shot.
  placeShot(tuning.DASH_DISTANCE / 2);
  h.flick(1, 0, 1);
  h.advance(0.3);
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

// Mechanic 3: two thumbs at the same time.

test('while one thumb runs, the other one held still curls her, and lifting it lets her run on', async () => {
  const h = await startHarness();
  const p = h.state.player;
  h.touchDown(1, 100, 500);
  h.touchMove(1, 160, 500);
  h.advance(0.5);
  expect(p.curled).toBe(false);
  h.holdCurl(2);
  const x = p.x;
  h.advance(0.5);
  expect(p.curled).toBe(true);
  expect(p.x).toBe(x);
  h.touchUp(2, 300, 500);
  h.advance(0.5);
  expect(p.curled).toBe(false);
  expect(p.x - x).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);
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
  expect(snowman.y).toBeCloseTo(-(touching + tuning.CURL_BURST_FORCE_MAX), 2);
});

// Mechanic 8: a turn of the screen in the middle of a run keeps the run and the input.

/** Half the view as the game logic gets it: whole units, one less than what shows. */
const halfOf = (s: { viewWidth: number; viewHeight: number }) => ({
  viewHalfW: Math.floor(s.viewWidth / 2) - 1,
  viewHalfH: Math.floor(s.viewHeight / 2) - 1,
});

test('turning to landscape and back keeps the run, and the held thumb goes on working', async () => {
  const h = await startHarness({ screen: PORTRAIT });
  h.touchDown(1, 300, 500);
  h.touchMove(1, 360, 500);
  h.advance(1);
  const before = h.debug.state();
  expect(before.viewHeight).toBeGreaterThan(before.viewWidth);
  // Every step gets half the view, for the hail.
  expect(h.debug.input()).toMatchObject(halfOf(before));

  h.setScreen(LANDSCAPE.width, LANDSCAPE.height);
  const turned = h.debug.state();
  expect(turned).toEqual({ ...before, viewWidth: before.viewHeight, viewHeight: before.viewWidth });
  expect(h.debug.stick()).toEqual({ x: 300, y: 500 });

  // The same thumb still moves her right.
  h.advance(0.5);
  const after = h.debug.state();
  expect(after.phase).toBe('playing');
  expect(h.debug.input()).toMatchObject(halfOf(after));
  expect(after.time).toBeCloseTo(before.time + 0.5, 5);
  expect(after.playerX - before.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);

  // And back to portrait.
  h.setScreen(PORTRAIT.width, PORTRAIT.height);
  h.advance(0.5);
  expect(h.debug.state().playerX - after.playerX).toBeCloseTo(tuning.PLAYER_SPEED / 2, 0);

  h.touchUp(1, 360, 500);
  h.advance(0.1);
  expect(h.debug.stick()).toBeNull();
});
