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
