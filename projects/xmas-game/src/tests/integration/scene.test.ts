// The staged scene of the debug handle, for screenshots of every M2 drawing.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEM_IDS, tuning } from '../../game';
import { LANDSCAPE, PORTRAIT, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

for (const [name, screen] of [
  ['portrait', PORTRAIT],
  ['landscape', LANDSCAPE],
] as const) {
  test(`in ${name} the scene shows every M2 drawing and holds still for a screenshot`, async () => {
    const h = await startHarness({ screen, isolate: false });
    h.advance(1);
    expect(() => h.debug.scene()).not.toThrow();
    h.advance(STEP);
    for (const after of [0, 5]) {
      h.advance(after);
      const s = h.debug.state();
      expect(s.chests).toHaveLength(2);
      expect(h.debug.arrows()).toHaveLength(1);
      expect(s.treats).toBe(1);
      expect(s.enemies).toBeGreaterThanOrEqual(3);
      expect(ITEM_IDS.filter((id) => s.items[id] > 0).length).toBeGreaterThanOrEqual(6);
      expect(Math.max(...Object.values(s.items))).toBeGreaterThan(1);
      expect(h.debug.banner().visible).toBe(true);
      expect(s.dashCharges).toBe(2);
      expect(s.maxHealth).toBeGreaterThan(tuning.PLAYER_MAX_HEALTH);
      expect(s.health).toBeLessThan(s.maxHealth);
      expect(h.state.protectionTimer).toBeGreaterThan(0);
    }
  });
}
