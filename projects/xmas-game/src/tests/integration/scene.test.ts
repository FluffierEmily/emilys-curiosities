// Every kind of enemy, shot, and hazard of each biome is drawn without a crash.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import type { Biome, EnemyKind, Shot, Zone } from '../../game';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

const scenes: Record<Biome, { shot: Shot['kind']; enemy: EnemyKind; zone: Zone['kind'] | null }> = {
  forest: { shot: 'ornament', enemy: 'gingerbread', zone: 'hail' },
  lake: { shot: 'clipboard', enemy: 'elf', zone: 'clock' },
  dresden: { shot: 'letter', enemy: 'form', zone: null },
  suburb: { shot: 'battery', enemy: 'wolf', zone: 'nail' },
};

test('the enemies, shots, and hazards of every biome can be drawn', async () => {
  const h = await startHarness({ isolate: false });
  for (const biome of Object.keys(scenes) as Biome[]) {
    const want = scenes[biome];
    h.debug.scene(biome);
    h.advance(STEP);
    expect(h.debug.state().biome).toBe(biome);
    expect(h.state.enemies.map((e) => e.kind)).toContain(want.enemy);
    expect(h.state.shots.map((s) => s.kind)).toContain(want.shot);
    if (want.zone) expect(h.state.zones.map((z) => z.kind)).toContain(want.zone);
  }
});
