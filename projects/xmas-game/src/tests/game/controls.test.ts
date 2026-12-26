// @vitest-environment node
import { vi } from 'vitest';
import { createGame, idleInput, step, tuning } from '../../game';
import type { GameState, Input } from '../../game';

vi.mock('../../game/levels', () => import('../open-levels'));

const DT = 1 / 60;
const idle = idleInput();

/** A game with spawning off and an immortal player. */
function quiet(): GameState {
  const s = createGame(1);
  s.spawnBudget = -1e9;
  return s;
}

function addEnemy(s: GameState, x: number, y: number, health = 1000) {
  s.enemies.push({
    id: s.nextId++,
    kind: 'snowman',
    x,
    y,
    radius: tuning.SNOWMAN_RADIUS,
    health,
    maxHealth: health,
    facingX: 0,
    facingY: 0,
    hitTimer: 0,
    throwTimer: 0,
  });
}

function run(s: GameState, input: Input, seconds: number) {
  for (let i = 0; i < Math.round(seconds / DT); i++) step(s, input, DT);
}

describe('dash', () => {
  test('starts with one charge and the idle input is all zero', () => {
    const s = createGame(1);
    expect(s.player.dashCharges).toBe(1);
    expect(s.player.maxDashCharges).toBe(1);
    expect(idleInput()).toEqual({
      moveX: 0,
      moveY: 0,
      aimX: 0,
      aimY: 0,
      dash: false,
      curl: false,
    });
  });

  test('moves her the dash distance in the dash time, the way she last moved', () => {
    const s = quiet();
    step(s, { ...idle, moveX: 0, moveY: -1 }, DT);
    const y0 = s.player.y;
    step(s, { ...idle, dash: true }, DT);
    expect(s.player.dashTimer).toBeGreaterThan(0);
    run(s, idle, tuning.DASH_DURATION - DT);
    expect(s.player.x).toBeCloseTo(0);
    expect(y0 - s.player.y).toBeCloseTo(tuning.DASH_DISTANCE, 0);
    expect(s.player.dashTimer).toBe(0);
  });

  test('ignores the move stick while it lasts', () => {
    const s = quiet();
    step(s, { ...idle, moveX: 1 }, DT);
    step(s, { ...idle, moveX: 0, moveY: 1, dash: true }, DT);
    run(s, { ...idle, moveY: 1 }, tuning.DASH_DURATION - DT);
    expect(Math.abs(s.player.y)).toBeLessThan(1);
  });

  test('uses a charge, and one returns after the recharge time', () => {
    const s = quiet();
    step(s, { ...idle, dash: true }, DT);
    expect(s.player.dashCharges).toBe(0);
    run(s, idle, tuning.DASH_RECHARGE - 0.2);
    expect(s.player.dashCharges).toBe(0);
    run(s, idle, 0.4);
    expect(s.player.dashCharges).toBe(1);
    expect(s.player.dashRecharge).toBe(0);
  });

  test('with no charge a dash does nothing', () => {
    const s = quiet();
    s.player.dashCharges = 0;
    s.player.dashRecharge = 2;
    step(s, { ...idle, moveX: 0, dash: true }, DT);
    expect(s.player.dashTimer).toBe(0);
    expect(s.player.x).toBe(0);
    expect(s.player.y).toBe(0);
    expect(s.player.dashCharges).toBe(0);
  });

  test('no contact damage during the dash, damage after it', () => {
    const s = quiet();
    addEnemy(s, 3, 0);
    step(s, { ...idle, moveY: 1 }, DT);
    const before = s.player.health;
    step(s, { ...idle, dash: true }, DT);
    run(s, idle, tuning.DASH_DURATION - 2 * DT);
    expect(s.player.dashTimer).toBeGreaterThan(0);
    expect(s.player.health).toBe(before);
    // After the dash, a snowman at her side hurts her again.
    run(s, idle, 2 * DT);
    addEnemy(s, s.player.x + 3, s.player.y);
    run(s, idle, 0.5);
    expect(s.player.health).toBeLessThan(before);
  });
});

describe('curl', () => {
  test('a curl held during a dash waits until the dash ends', () => {
    const s = quiet();
    step(s, { ...idle, moveY: 1 }, DT);
    step(s, { ...idle, dash: true }, DT);
    const y = s.player.y;
    step(s, { ...idle, curl: true }, DT);
    expect(s.player.curled).toBe(false);
    expect(s.player.curlCharge).toBe(0);
    expect(s.player.y).toBeGreaterThan(y);
    run(s, { ...idle, curl: true }, tuning.DASH_DURATION);
    expect(s.player.dashTimer).toBe(0);
    expect(s.player.curled).toBe(true);
    const stop = s.player.y;
    run(s, { ...idle, curl: true }, 0.2);
    expect(s.player.y).toBe(stop);
  });

  test('stops movement and throwing', () => {
    const s = quiet();
    addEnemy(s, 0, 50);
    run(s, { ...idle, moveX: 1, curl: true }, 0.5);
    expect(s.player.curled).toBe(true);
    expect(s.player.x).toBe(0);
    expect(s.snowballs).toHaveLength(0);
  });

  test('cuts contact damage by 75%', () => {
    const lost = (curl: boolean) => {
      const s = quiet();
      addEnemy(s, 3, 0);
      run(s, { ...idle, curl }, 0.5);
      return tuning.PLAYER_MAX_HEALTH - s.player.health;
    };
    expect(lost(true)).toBeCloseTo(0.25 * lost(false), 5);
  });

  test('the charge fills in 1.2 s and stops at 1', () => {
    const s = quiet();
    run(s, { ...idle, curl: true }, tuning.CURL_CHARGE_TIME / 2);
    expect(s.player.curlCharge).toBeCloseTo(0.5, 1);
    run(s, { ...idle, curl: true }, 2);
    expect(s.player.curlCharge).toBe(1);
  });

  /** Holds the curl for `hold` seconds, then releases, and returns how far a snowman at `d` moved. */
  function pushed(hold: number, d: number) {
    const s = quiet();
    addEnemy(s, d, 0);
    run(s, { ...idle, curl: true }, hold);
    const x = s.enemies[0]!.x;
    step(s, idle, DT);
    return {
      s,
      moved: s.enemies[0]!.x - x,
    };
  }

  test('release pushes snowmen away and clears the curl', () => {
    const { s, moved } = pushed(0.6, 20);
    expect(moved).toBeGreaterThan(5);
    expect(s.player.curled).toBe(false);
    expect(s.player.curlCharge).toBe(0);
    expect(s.player.burstTimer).toBeGreaterThan(0);
    expect(s.player.burstRadius).toBeGreaterThan(0);
  });

  test('reach and force grow with the charge', () => {
    const weak = pushed(0.1, 20);
    const strong = pushed(1.2, 20);
    expect(strong.s.player.burstRadius).toBeGreaterThan(
      weak.s.player.burstRadius,
    );
    expect(strong.moved).toBeGreaterThan(weak.moved);
    // A snowman between the two reaches is pushed by the full curl only.
    const mid =
      (weak.s.player.burstRadius + strong.s.player.burstRadius) / 2 + 3;
    expect(pushed(0.1, mid).moved).toBeLessThan(1);
    expect(pushed(1.2, mid).moved).toBeGreaterThan(5);
  });

  test('the push does no damage', () => {
    const { s } = pushed(1.2, 20);
    expect(s.enemies[0]!.health).toBe(1000);
    expect(s.enemies[0]!.hitTimer).toBe(0);
    expect(s.defeated).toBe(0);
  });
});

describe('aim', () => {
  test('an aim over 0.2 sets the throw direction with no snowman in range', () => {
    const s = quiet();
    step(s, { ...idle, aimX: 0, aimY: -0.5 }, DT);
    expect(s.snowballs).toHaveLength(1);
    expect(s.snowballs[0]!.vy).toBeCloseTo(-tuning.SNOWBALL_SPEED);
    expect(s.player.throwY).toBeCloseTo(-1);
    expect(s.player.throwX).toBeCloseTo(0);
  });

  test('an aim wins over a nearer snowman', () => {
    const s = quiet();
    addEnemy(s, 0, 30);
    step(s, { ...idle, aimX: 1, aimY: 0 }, DT);
    expect(s.snowballs[0]!.vx).toBeGreaterThan(0);
    expect(Math.abs(s.snowballs[0]!.vy)).toBeLessThan(1e-6);
  });

  test('an aim of 0.2 or less counts as no aim', () => {
    const s = quiet();
    step(s, { ...idle, aimX: 0.2 }, DT);
    expect(s.snowballs).toHaveLength(0);
    addEnemy(s, 0, 30);
    step(s, { ...idle, aimX: 0.2 }, DT);
    expect(s.snowballs[0]!.vy).toBeGreaterThan(0);
  });

  test('a zero aim throws at the nearest snowman in range', () => {
    const s = quiet();
    addEnemy(s, 80, 0);
    addEnemy(s, 0, -40);
    step(s, idle, DT);
    expect(s.snowballs).toHaveLength(1);
    expect(s.snowballs[0]!.vy).toBeCloseTo(-tuning.SNOWBALL_SPEED);
    expect(s.player.throwY).toBeCloseTo(-1);
  });
});

describe('hit flash', () => {
  test('a hit sets the timer, and it counts down to zero', () => {
    const s = quiet();
    addEnemy(s, 0, 20);
    let seen = 0;
    for (let i = 0; i < 20 && seen === 0; i++) {
      step(s, idle, DT);
      seen = s.enemies[0]!.hitTimer;
    }
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBeLessThanOrEqual(tuning.HIT_FLASH);
    // Stop her throwing more so the timer can run out.
    s.snowballs.length = 0;
    s.fireTimer = 1e9;
    run(s, idle, tuning.HIT_FLASH + 0.05);
    expect(s.enemies[0]!.hitTimer).toBe(0);
  });
});
