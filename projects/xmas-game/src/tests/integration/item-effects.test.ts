import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { DOUBLE_TAP_MS } from '../../engine/input';
import { type ItemId, ITEMS, rollItem, tuning } from '../../game';
import { type Harness, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// Mechanic 11: each kind of item effect, from the pickup to the changed behavior. Each test
// runs the same play twice, without and with the item, and compares.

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
    const { y } = h.state.player;
    // Every charge comes back, also the one of the item.
    h.advance(2 * tuning.DASH_RECHARGE);
    expect(h.state.player.dashCharges).toBe(item ? 2 : 1);
    return y;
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
    const gained = h.state.player.health - 50;
    // Full health stays full: it never goes over the maximum.
    h.state.player.health = h.state.player.maxHealth;
    h.advance(1);
    expect(h.state.player.health).toBe(h.state.player.maxHealth);
    return gained;
  };
  expect(await healed(null)).toBe(0);
  expect(await healed('pjs')).toBeCloseTo(2 * tuning.PJS_REGEN, 1);
});

test('armor: each heated blanket takes 3 off a hit of an enemy, down to 0, and nothing off a hazard', async () => {
  const lost = async (copies: number, setUp: (h: Harness) => void) => {
    const h = await runWith(null);
    for (let i = 0; i < copies; i++) h.giveItem('heatedBlanket');
    setUp(h);
    h.advance(0.1);
    expect(h.state.shots).toHaveLength(0);
    return tuning.PLAYER_MAX_HEALTH - h.state.player.health;
  };
  const shot = (h: Harness) => {
    const { x, y } = h.state.player;
    h.state.shots.push({ id: h.state.nextId++, kind: 'ornament', x, y, vx: 0, vy: 0, radius: 2, life: 1, damage: 8 });
  };
  const nail = (h: Harness) => {
    const { x, y } = h.state.player;
    h.state.zones.push({ id: h.state.nextId++, kind: 'nail', x, y, radius: 3, warn: 0, life: 5 });
  };
  expect(await lost(0, shot)).toBe(8);
  expect(await lost(1, shot)).toBe(5);
  expect(await lost(2, shot)).toBe(2);
  expect(await lost(3, shot)).toBe(0);
  expect(await lost(3, nail)).toBe(tuning.NAIL_DAMAGE);
});

for (const [name, item, time, share] of [
  ['burn: with the air fryer', 'airFryer', tuning.BURN_TIME, tuning.BURN_DAMAGE],
  ["bleed: with the women's razor", 'razor', tuning.BLEED_TIME, tuning.BLEED_DAMAGE],
] as const) {
  test(`${name} one hit goes on hurting for ${time} seconds, more with each copy, and then it stops`, async () => {
    const lost = async (copies: number) => {
      const h = await runWith(null);
      h.state.attackTimers.hail = Infinity;
      for (let i = 0; i < copies; i++) h.giveItem(item);
      const s = h.placeSnowman(0, 40);
      // One throw only.
      h.advance(0.1);
      h.state.fireTimer = Infinity;
      h.advance(time + 1);
      const after = s.health;
      h.advance(1);
      expect(s.health).toBe(after);
      return 1000 - after;
    };
    const one = 1 + time * share;
    expect(await lost(1)).toBeCloseTo(one, 5);
    expect(await lost(2)).toBeCloseTo(1 + 2 * time * share, 5);
  });
}

test('burn: a snowman that burns to nothing counts as defeated', async () => {
  const h = await runWith('airFryer');
  h.placeSnowman(0, 40, 2);
  h.advance(0.1);
  h.state.fireTimer = Infinity;
  h.advance(1);
  expect(h.state.defeated).toBe(0);
  h.advance(1);
  expect(h.state.defeated).toBe(1);
});

test('lint roller: each copy adds a snowball to a throw, on either side of the aim, and each one burns', async () => {
  const h = await runWith('airFryer');
  h.giveItem('lintRoller');
  h.giveItem('lintRoller');
  const angle = (tuning.LINT_ROLLER_ANGLE * Math.PI) / 180;
  const at = (turn: number) => h.placeSnowman(Math.sin(turn) * 70, Math.cos(turn) * 70);
  const snowmen = [at(0), at(-angle * 1.5), at(angle * 1.5)];
  aimDown(h);
  h.advance(0.1);
  h.state.fireTimer = Infinity;
  expect(h.state.snowballs).toHaveLength(3);
  h.advance(0.5);
  for (const s of snowmen) expect(s.burn).toBeDefined();
});

test('burn: a second hit starts the 3 seconds again and does not add to them', async () => {
  const h = await runWith('airFryer');
  const s = h.placeSnowman(0, 40);
  /** One throw, up to the step in which it hits. */
  const hit = () => {
    const before = s.burn?.time ?? 0;
    h.state.fireTimer = 0;
    h.advance(STEP);
    h.state.fireTimer = Infinity;
    for (let i = 0; i < 60 && (s.burn?.time ?? 0) <= before; i++) h.advance(STEP);
  };
  hit();
  const { dps } = s.burn!;
  h.advance(1);
  expect(s.burn!.time).toBeLessThan(tuning.BURN_TIME - 0.9);
  hit();
  expect(s.burn!.time).toBeGreaterThan(tuning.BURN_TIME - 0.1);
  expect(s.burn!.time).toBeLessThanOrEqual(tuning.BURN_TIME);
  expect(s.burn!.dps).toBe(dps);
});

test('a wounded snowman that she leaves far behind comes back without its wounds', async () => {
  const h = await runWith('airFryer');
  h.giveItem('razor');
  const s = h.placeSnowman(0, 40);
  h.advance(0.6);
  h.state.fireTimer = Infinity;
  expect([s.burn, s.bleed]).not.toContain(undefined);
  s.x = tuning.DESPAWN_RADIUS + 50;
  h.advance(STEP);
  expect([s.burn, s.bleed]).toEqual([undefined, undefined]);
});

test('bleed: a snowman with just as much health as one hit and its bleed take falls', async () => {
  const h = await runWith('razor');
  // 1 for the hit, and 5 seconds of 0.4.
  h.placeSnowman(0, 40, 1 + tuning.BLEED_TIME * tuning.BLEED_DAMAGE);
  h.advance(0.1);
  h.state.fireTimer = Infinity;
  h.advance(tuning.BLEED_TIME + 1);
  expect(h.state.defeated).toBe(1);
});

// Mechanic 14: Ricky & Blue drops after 100 damage taken, and the curl release then damages snowmen.

test('100 damage from a snowman at her side drops Ricky & Blue, and her next curl release is a blast that hurts every snowman in reach', async () => {
  const h = await startHarness();
  h.state.attackTimers.hail = Infinity;
  // Sprouts, as from a chest, give her the health to live through the damage.
  h.giveItem('sprouts');
  expect(h.state.player.health).toBeGreaterThan(tuning.RICKY_BLUE_DAMAGE_STEP);
  const close = h.placeSnowman(11, 0, 1e9);
  while (h.state.items.rickyBlue === 0 && h.state.phase === 'playing' && h.state.time < 200) h.advance(0.5);
  const s = h.debug.state();
  expect(s.phase).toBe('playing');
  expect(s.damageTaken).toBeGreaterThanOrEqual(tuning.RICKY_BLUE_DAMAGE_STEP);
  expect(s.damageTaken).toBeLessThan(tuning.RICKY_BLUE_DAMAGE_STEP + 1);
  expect(s.items.rickyBlue).toBe(1);
  expect(s.stats.blastLevel).toBe(1);
  expect(h.debug.banner()).toMatchObject({ text: ITEMS.rickyBlue.name, visible: true });

  // A second snowman in reach behind her, and one far out of reach.
  const behind = h.placeSnowman(h.state.player.x - 20, h.state.player.y, 1e9);
  const far = h.placeSnowman(h.state.player.x, h.state.player.y + 150, 1e9);
  const button = h.curlButton();
  h.touchDown(1, button.x, button.y);
  h.advance(tuning.CURL_CHARGE_TIME + 0.1);
  expect(h.state.player.curlCharge).toBe(1);
  const before = [close.health, behind.health, far.health];
  h.touchUp(1, button.x, button.y);
  h.advance(STEP);
  const blast = h.debug.events().find((e) => e.type === 'blast');
  expect(blast).toBeDefined();
  expect(Math.hypot(far.x - h.state.player.x, far.y - h.state.player.y)).toBeGreaterThan(h.state.player.burstRadius);
  expect(close.health).toBeLessThan(before[0]);
  expect(behind.health).toBeLessThan(before[1]);
  expect(far.health).toBe(before[2]);
});

test('without Ricky & Blue the curl release only pushes', async () => {
  const h = await startHarness();
  const close = h.placeSnowman(20, 0);
  const button = h.curlButton();
  h.touchDown(1, button.x, button.y);
  h.advance(tuning.CURL_CHARGE_TIME + 0.1);
  h.touchUp(1, button.x, button.y);
  h.advance(STEP);
  expect(h.debug.events().some((e) => e.type === 'blast')).toBe(false);
  expect(close.health).toBe(1000);
});
