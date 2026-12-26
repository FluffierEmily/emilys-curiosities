// Mechanic 11: each kind of item effect, from the pickup to the changed behavior. Each test
// runs the same play twice, without and with the item, and compares.
import { vi } from 'vitest';
import { DOUBLE_TAP_MS } from '../../engine/input';
import { rollItem, tuning, type ItemId } from '../../game';
import { startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** A fresh, isolated run, with `item` given first when there is one. */
async function runWith(item: ItemId | null): Promise<Harness> {
  const h = await startHarness();
  if (item) h.giveItem(item);
  h.advance(0.1);
  return h;
}

/** Holds the aim thumb straight down, so she throws down without a snowman to aim at. */
function aimDown(h: Harness): void {
  h.touchDown(2, 300, 500);
  h.touchMove(2, 300, 560);
}

test('move speed: a chest that gives mocha makes her cover more ground in the same time', async () => {
  // She walks into a chest first; with `mocha` the random state is set so that the chest gives it.
  const walked = async (mocha: boolean) => {
    const h = await runWith(null);
    h.placeChest(20, 0);
    if (mocha) h.rigRandom((s) => rollItem(s) === 'mocha');
    else h.rigRandom((s) => rollItem(s) === 'weights');
    h.walk(1, 0, 0.5);
    expect(h.state.chests).toHaveLength(0);
    expect(h.state.items.mocha).toBe(mocha ? 1 : 0);
    const x = h.state.player.x;
    h.walk(1, 0, 1);
    return h.state.player.x - x;
  };
  expect(await walked(false)).toBeCloseTo(tuning.PLAYER_SPEED, 0);
  expect(await walked(true)).toBeCloseTo(tuning.PLAYER_SPEED * (1 + tuning.MOCHA_SPEED), 0);
});

test('maximum health: with sprouts her maximum rises, she heals, and a treat heals her past the old maximum', async () => {
  const h = await runWith('sprouts');
  const max = tuning.PLAYER_MAX_HEALTH + tuning.SPROUTS_HEALTH;
  expect(h.debug.state()).toMatchObject({ maxHealth: max, health: max });
  h.state.player.health = tuning.PLAYER_MAX_HEALTH - 2;
  h.placeTreat(20, 0);
  h.walk(1, 0, 0.5);
  expect(h.state.player.health).toBe(tuning.PLAYER_MAX_HEALTH - 2 + tuning.TREAT_HEAL);
  expect(h.state.player.health).toBeGreaterThan(tuning.PLAYER_MAX_HEALTH);
});

test('damage: with kaiserschmarrn a snowman falls to one snowball instead of two', async () => {
  const thrown = async (item: ItemId | null) => {
    const h = await runWith(item);
    h.placeSnowman(0, 40, 2);
    let balls = 0;
    let lastId = -1;
    while (h.state.defeated === 0 && h.state.time < 5) {
      h.advance(1 / 60);
      for (const b of h.state.snowballs) {
        if (b.id <= lastId) continue;
        balls++;
        lastId = b.id;
      }
    }
    return balls;
  };
  expect(await thrown(null)).toBe(2);
  expect(await thrown('kaiserschmarrn')).toBe(1);
});

test('fire rate: with moro de guandules she throws more snowballs in the same time', async () => {
  const thrown = async (item: ItemId | null) => {
    const h = await runWith(item);
    aimDown(h);
    const first = h.state.nextId;
    h.advance(3);
    return h.state.nextId - first;
  };
  const plain = await thrown(null);
  const fast = await thrown('moro');
  expect(plain).toBe(Math.round(3 / tuning.FIRE_INTERVAL));
  expect(fast).toBe(Math.round((3 * (1 + tuning.MORO_FIRE_RATE)) / tuning.FIRE_INTERVAL));
});

test('knockback: with weights a hit snowman is pushed back', async () => {
  const after = async (item: ItemId | null) => {
    const h = await runWith(item);
    const s = h.placeSnowman(0, 40);
    h.advance(0.4);
    expect(s.health).toBe(1000 - 1);
    return s.y;
  };
  const plain = await after(null);
  const pushed = await after('weights');
  expect(pushed - plain).toBeCloseTo(tuning.WEIGHTS_KNOCKBACK, 5);
});

test('dash charges: with matcha latte two double taps in a row give two dashes', async () => {
  const dashed = async (item: ItemId | null) => {
    const h = await runWith(item);
    for (const id of [1, 3]) {
      h.tap(id, 100, 500);
      h.advance(DOUBLE_TAP_MS / 2000);
      h.touchDown(id + 1, 100, 500);
      h.advance(0.25);
      h.touchUp(id + 1, 100, 500);
    }
    return h.state.player.y;
  };
  // She walks on after a dash, so a second dash wins its distance less the walk of the same time.
  const gain = tuning.DASH_DISTANCE - tuning.DASH_DURATION * tuning.PLAYER_SPEED;
  expect((await dashed('matcha')) - (await dashed(null))).toBeCloseTo(gain, 5);
});

test('pierce: with tostones one snowball hits two snowmen in a line', async () => {
  const hits = async (item: ItemId | null) => {
    const h = await runWith(item);
    const near = h.placeSnowman(0, 30);
    const far = h.placeSnowman(0, 50);
    // One throw only: it flies before the next is due.
    h.advance(0.4);
    return [1000 - near.health, 1000 - far.health];
  };
  expect(await hits(null)).toEqual([1, 0]);
  expect(await hits('tostones')).toEqual([1, 1]);
});

test('health regeneration: with Christmas PJs she regains health over time', async () => {
  const healed = async (item: ItemId | null) => {
    const h = await runWith(item);
    h.state.player.health = 50;
    h.advance(2);
    return h.state.player.health - 50;
  };
  expect(await healed(null)).toBe(0);
  expect(await healed('pjs')).toBeCloseTo(2 * tuning.PJS_REGEN, 1);
});
