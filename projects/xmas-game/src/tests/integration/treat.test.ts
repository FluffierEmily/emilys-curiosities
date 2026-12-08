// Mechanic 12: she walks over a healing treat, and her health rises.
import { vi } from 'vitest';
import { tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('walking over a treat heals her by its amount, and the treat is gone', async () => {
  const h = await startHarness();
  h.state.player.health = 50;
  h.placeTreat(20, 0);
  h.advance(0.5);
  expect(h.debug.state()).toMatchObject({ health: 50, treats: 1 });

  h.walk(1, 0, 0.5);
  expect(h.debug.state()).toMatchObject({ health: 50 + tuning.TREAT_HEAL, treats: 0 });
});

test('a treat does not heal her above her maximum health', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth - 3;
  h.placeTreat(20, 0);
  h.walk(1, 0, 0.5);
  expect(h.debug.state()).toMatchObject({ health: h.state.player.maxHealth, treats: 0 });
});
