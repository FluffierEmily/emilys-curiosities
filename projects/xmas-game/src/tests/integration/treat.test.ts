// Mechanic 12: a defeated snowman drops a healing treat, she walks over it, and her health rises.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { random } from '../../game/random';
import { startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** Places a weak snowman, sets the random state so that the drop roll succeeds, and lets her snowballs defeat it. */
async function dropTreat(h: Harness): Promise<void> {
  h.placeSnowman(0, 30, 1);
  h.rigRandom((s) => random(s) < tuning.TREAT_DROP_CHANCE);
  while (h.state.defeated === 0 && h.state.time < 5) h.advance(1 / 60);
  expect(h.state.defeated).toBe(1);
}

/** Walks her straight onto the first treat. */
function walkOnto(h: Harness): void {
  const t = h.state.treats[0];
  const dx = t.x - h.state.player.x;
  const dy = t.y - h.state.player.y;
  h.walk(dx, dy, Math.hypot(dx, dy) / h.state.stats.moveSpeed + 0.1);
}

test('a defeated snowman drops a treat, and walking over it heals her by its amount', async () => {
  const h = await startHarness();
  h.state.player.health = 50;
  await dropTreat(h);
  expect(h.debug.state()).toMatchObject({ health: 50, treats: 1 });

  walkOnto(h);
  expect(h.debug.state()).toMatchObject({ health: 50 + tuning.TREAT_HEAL, treats: 0 });
});

test('a treat does not heal her above her maximum health', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth - 3;
  await dropTreat(h);
  walkOnto(h);
  expect(h.debug.state()).toMatchObject({ health: h.state.player.maxHealth, treats: 0 });
});
