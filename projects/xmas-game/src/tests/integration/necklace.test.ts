// Mechanic 13: the heart necklace. At zero health she revives once with full health, and the
// run ends the second time.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('with the necklace she revives once with full health and a moment of protection; the second time the run ends', async () => {
  const h = await startHarness();
  h.giveItem('necklace');
  expect(h.debug.state().stats.revivesLeft).toBe(1);
  // A snowman at her side wears down her last bit of health.
  h.state.player.health = 0.5;
  const snowman = h.placeSnowman(11, 0);
  let revived = false;
  while (!revived && h.state.time < 5) {
    h.advance(STEP);
    revived = h.debug.events().some((e) => e.type === 'revived');
  }
  expect(revived).toBe(true);
  const s = h.debug.state();
  expect(s.phase).toBe('playing');
  expect(s.health).toBe(s.maxHealth);
  expect(s.stats.revivesLeft).toBe(0);
  expect(h.state.protectionTimer).toBeGreaterThan(0);
  // The snowman was pushed back.
  expect(Math.hypot(snowman.x, snowman.y)).toBeGreaterThan(tuning.REVIVE_PUSH);

  // She takes no damage while the protection lasts, even with the snowman back at her side.
  snowman.x = 11;
  snowman.y = 0;
  h.advance(tuning.REVIVE_PROTECTION / 2);
  expect(h.state.player.health).toBe(h.state.player.maxHealth);
  h.advance(tuning.REVIVE_PROTECTION / 2 + 0.1);
  expect(h.state.protectionTimer).toBe(0);
  expect(h.state.player.health).toBeLessThan(h.state.player.maxHealth);

  // The second time her health reaches zero, the run ends.
  h.state.player.health = 0.5;
  h.advance(1);
  expect(h.debug.state()).toMatchObject({ phase: 'over', health: 0 });
});

test('without the necklace the run ends the first time', async () => {
  const h = await startHarness();
  h.state.player.health = 0.5;
  h.placeSnowman(11, 0);
  h.advance(1);
  expect(h.debug.state()).toMatchObject({ phase: 'over', health: 0 });
});
