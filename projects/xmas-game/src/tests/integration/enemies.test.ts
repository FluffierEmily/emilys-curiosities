import { vi } from 'vitest';
import { type EnemyKind, tuning } from '../../game';
import { newWolf } from '../../game/wolf';
import { FRAME_MS, type Harness, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// The wolf: it stops 40 units away, gets ready for a second, and leaps. A step to the side dodges it.

async function withWolf() {
  const h = await startHarness();
  const e = h.placeSnowman(0, tuning.WOLF_STAND_DISTANCE);
  e.kind = 'wolf';
  e.wolf = newWolf();
  return h;
}

test('a wolf 40 units away hits her once for 12 when she stands still', async () => {
  const h = await withWolf();
  const before = h.state.player.health;
  h.advance(tuning.WOLF_READY_TIME + tuning.WOLF_LEAP_TIME);
  expect(before - h.state.player.health).toBeCloseTo(tuning.WOLF_DAMAGE, 5);
});

test('a wolf that she walks away from sideways does not hit her', async () => {
  const h = await withWolf();
  const before = h.state.player.health;
  h.walk(1, 0, tuning.WOLF_READY_TIME + tuning.WOLF_LEAP_TIME);
  expect(h.state.player.health).toBe(before);
});

// Milestone I: all enemies get stronger at set times of a stage, and a new stage starts without the powers.

/** Runs `frames` steps and returns the levels that the game reported. */
function levels(h: Harness, frames: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < frames; i++) {
    h.advance(FRAME_MS / 1000);
    for (const e of h.debug.events()) if (e.type === 'enemiesPowered') out.push(e.level);
  }
  return out;
}

test('each power arrives at its time, once, and a new stage starts without them', async () => {
  const h = await startHarness();
  h.state.attackTimers.hail = Infinity;
  h.state.fireTimer = Infinity;
  const e = h.placeSnowman(200, 0, 8);
  for (const [i, time] of tuning.ENEMY_POWER_TIMES.entries()) {
    h.state.stageTime = time - 0.04;
    expect(levels(h, 1)).toEqual([]);
    expect(levels(h, 5)).toEqual([i + 1]);
    expect(h.state.enemyPower).toBe(i + 1);
  }
  expect(e.maxHealth).toBe(8 * tuning.ENEMY_POWER_HEALTH);
  expect(e.health).toBe(8 * tuning.ENEMY_POWER_HEALTH);

  const p = h.state.player;
  h.state.portal = { id: h.state.nextId++, x: p.x, y: p.y, radius: tuning.PORTAL_RADIUS };
  expect(levels(h, 2)).toEqual([]);
  expect(h.state.stage).toBe(1);
  expect(h.state.enemyPower).toBe(0);
});

test('a crowd with the third power takes no more than the most touch damage a second', async () => {
  const h = await startHarness();
  h.state.attackTimers.hail = Infinity;
  h.state.fireTimer = Infinity;
  h.state.stageTime = tuning.ENEMY_POWER_TIMES[2];
  const p = h.state.player;
  // Three round her, each close enough to touch.
  const reach = p.radius + tuning.SNOWMAN_RADIUS;
  for (const a of [0, 1, 2]) {
    const angle = (a * 2 * Math.PI) / 3;
    h.placeSnowman(p.x + Math.cos(angle) * reach, p.y + Math.sin(angle) * reach);
  }
  const start = p.health;
  h.advance(1);
  expect(start - p.health).toBeCloseTo(tuning.CONTACT_MAX_DPS, 1);
});

test('the first power makes every kind of enemy faster', async () => {
  /** Units that an enemy of the kind walks toward her in half a second. */
  const walked = async (kind: EnemyKind, powered: boolean) => {
    const h = await startHarness();
    h.state.attackTimers.hail = Infinity;
    h.state.fireTimer = Infinity;
    h.state.enemyPower = powered ? 1 : 0;
    const e = h.placeSnowman(250, 0);
    e.kind = kind;
    if (kind === 'wolf') e.wolf = newWolf();
    h.advance(0.5);
    const units = 250 - e.x;
    stopHarness();
    return units;
  };
  for (const kind of ['snowman', 'gingerbread', 'elf', 'wolf', 'form'] as const) {
    const share = (await walked(kind, true)) / (await walked(kind, false));
    expect(share, kind).toBeCloseTo(tuning.ENEMY_POWER_SPEED, 2);
  }
});

test('the leap of a wolf hits harder with the third power', async () => {
  const h = await startHarness();
  h.state.attackTimers.hail = Infinity;
  h.state.fireTimer = Infinity;
  h.state.enemyPower = 3;
  const e = h.placeSnowman(0, tuning.WOLF_STAND_DISTANCE);
  e.kind = 'wolf';
  e.wolf = newWolf();
  const start = h.state.player.health;
  h.advance(tuning.WOLF_READY_TIME + tuning.WOLF_LEAP_TIME);
  expect(start - h.state.player.health).toBeCloseTo(tuning.WOLF_DAMAGE * tuning.ENEMY_POWER_DAMAGE, 5);
});
