// Mechanic 14: Ricky & Blue drops after 100 damage taken, and the curl release then damages snowmen.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEMS, tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('100 damage from a snowman at her side drops Ricky & Blue, and her next curl release is a blast that hurts every snowman in reach', async () => {
  const h = await startHarness();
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
