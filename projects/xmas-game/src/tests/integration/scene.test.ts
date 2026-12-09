// The staged scene of the debug handle, for screenshots of every M2 and M3 drawing.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { ITEM_IDS, tuning, type Biome, type EnemyKind, type Shot, type Zone } from '../../game';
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

const scenes: Record<Biome, { shot: Shot['kind']; kinds: EnemyKind[]; zones: Zone['kind'][]; cars: boolean[] }> = {
  forest: { shot: 'ornament', kinds: ['snowman', 'gingerbread', 'elf', 'wolf'], zones: ['hail', 'hail'], cars: [] },
  lake: { shot: 'clipboard', kinds: ['snowman', 'gingerbread', 'elf', 'wolf'], zones: ['clock', 'hail', 'hail'], cars: [] },
  dresden: { shot: 'letter', kinds: ['snowman', 'gingerbread', 'elf', 'wolf', 'form'], zones: [], cars: [] },
  suburb: {
    shot: 'battery',
    kinds: ['snowman', 'gingerbread', 'elf', 'wolf'],
    zones: ['cloud', ...Array<Zone['kind']>(tuning.NAIL_COUNT).fill('nail'), 'puddle'],
    cars: [true, false],
  },
};

for (const [name, screen] of [
  ['portrait', PORTRAIT],
  ['landscape', LANDSCAPE],
] as const) {
  test(`the staged scene of each biome builds in ${name}, from a clean field each time`, async () => {
    const h = await startHarness({ screen, isolate: false });
    // The item counts and dash charges of the first call, to compare with the later calls.
    let first: { items: Record<string, number>; dash: number; maxDash: number } | undefined;
    h.advance(1);
    for (const biome of Object.keys(scenes) as Biome[]) {
      const want = scenes[biome];
      // A second call builds the same clean scene.
      h.debug.scene(biome);
      h.advance(STEP);
      h.debug.scene(biome);
      h.advance(STEP);
      const s = h.debug.state();
      expect(s.biome).toBe(biome);
      // The three obstacle kinds near her, one branch broken away, and a tall solid see-through.
      const near = h.debug
        .obstacles()
        .filter((o) => Math.abs(o.x - s.playerX) <= 70 && Math.abs(o.y - s.playerY) <= 60);
      // The scene spot of a level with no spot that shows all three kinds (the lake has no branch) stays where she is.
      if (h.state.broken.length > 0) {
        expect([...new Set(near.map((o) => o.kind))].sort()).toEqual(['branch', 'low', 'tall']);
        expect(h.state.broken).toHaveLength(1);
        expect(h.debug.obstacles().map((o) => o.id)).not.toContain(h.state.broken[0]);
        expect(near.some((o) => o.kind === 'tall' && o.alpha < 1)).toBe(true);
      }
      if (biome === 'lake') expect(h.debug.snowPatches()).toBeGreaterThan(0);
      expect([...new Set(h.state.enemies.map((e) => e.kind))].sort()).toEqual([...want.kinds].sort());
      expect(s.enemies).toBe(4 + (biome === 'dresden' ? tuning.FORM_COUNT : 0));
      expect(h.state.shots.map((x) => x.kind)).toEqual([want.shot, want.shot]);
      expect(h.state.zones.map((z) => z.kind).sort()).toEqual(want.zones);
      expect(h.state.cars.map((c) => c.warn > 0)).toEqual(want.cars);
      expect(s.chests).toHaveLength(2);
      expect(h.debug.portalArrow()).not.toBeNull();
      expect(h.debug.banner().visible).toBe(true);
      // Every call builds the items and the stats from a clean state.
      first ??= { items: s.items, dash: s.dashCharges, maxDash: h.state.player.maxDashCharges };
      expect(s.items).toEqual(first.items);
      expect(s.dashCharges).toBe(first.dash);
      expect(h.state.player.maxDashCharges).toBe(first.maxDash);
    }
    // It holds still for a screenshot.
    const shot = { ...h.state.shots[0] };
    h.advance(5);
    expect(h.state.shots[0]).toMatchObject({ x: shot.x, y: shot.y });
    expect(h.state.cars).toHaveLength(2);
  });
}
