// Mechanic 14: Ricky & Blue drops after 100 damage taken, and the curl release then damages snowmen.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEMS, tuning } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('100 damage taken drops Ricky & Blue, and her next curl release is a blast that hurts every snowman in reach', async () => {
  const h = await startHarness();
  // Nearly 100 damage taken already; a snowman at her side adds the rest.
  h.state.damageTaken = tuning.RICKY_BLUE_DAMAGE_STEP - 0.5;
  const close = h.placeSnowman(11, 0);
  h.advance(0.3);
  expect(h.debug.state().items.rickyBlue).toBe(0);
  h.advance(0.3);
  expect(h.debug.state().damageTaken).toBeGreaterThanOrEqual(tuning.RICKY_BLUE_DAMAGE_STEP);
  expect(h.debug.state().items.rickyBlue).toBe(1);
  expect(h.debug.state().stats.blastLevel).toBe(1);
  expect(h.debug.banner()).toBe(ITEMS.rickyBlue.name);

  // A second snowman in reach behind her, and one far out of reach.
  const behind = h.placeSnowman(-20, 0);
  const far = h.placeSnowman(0, 85);
  const button = h.curlButton();
  h.touchDown(1, button.x, button.y);
  h.advance(tuning.CURL_CHARGE_TIME + 0.1);
  expect(h.state.player.curlCharge).toBe(1);
  const before = [close.health, behind.health, far.health];
  h.touchUp(1, button.x, button.y);
  h.advance(STEP);
  expect(h.debug.events()).toContainEqual({ type: 'blast', radius: tuning.CURL_BURST_RADIUS_MAX });
  expect(before[0] - close.health).toBe(tuning.BLAST_DAMAGE);
  expect(before[1] - behind.health).toBe(tuning.BLAST_DAMAGE);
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
