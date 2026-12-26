import { vi } from 'vitest';
import { LANDSCAPE, startHarness, stopHarness, type Harness } from './harness';
import { MOUSE_AIM_MS } from '../../engine/input';
import { tuning } from '../../game';
import { STEP } from '../../engine/clock';
import { random } from '../../game/random';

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
