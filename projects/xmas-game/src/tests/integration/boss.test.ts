import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { BIOMES, BOSSES, BOSS_SCRIPTS, tuning } from '../../game';
import { startShrines } from '../../game/shrines';
import { BOSS_NAMES } from '../../engine/boss';
import { missingGlyphs } from '../../engine/font';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

test('every glyph of the names of the bosses is in the font', () => {
  for (const { title, tag } of Object.values(BOSS_NAMES)) expect(missingGlyphs(`${title}${tag}`.replaceAll(' ', ''))).toEqual([]);
});

test.each(BIOMES)('the boss of %s shows its name, and every attack draws', async (biome) => {
  const h = await startHarness();
  h.state.biome = biome;
  h.state.player.health = h.state.player.maxHealth = 1e9;
  h.advance(STEP);
  h.isolate();
  h.debug.boss();
  h.advance(4 * STEP);
  expect(h.debug.banner().text).toBe(BOSS_NAMES[BOSSES[biome]].title);
  expect(h.debug.timer()).toBe('0:00');
  h.advance(tuning.BOSS_WARN);
  h.state.stats.damage = 0;
  const e = h.state.enemies.find((q) => q.boss)!;
  e.health = e.maxHealth;
  for (const attack of Object.keys(BOSS_SCRIPTS[e.boss!.kind].attacks)) {
    Object.assign(e.boss!, { state: 'attack', attack, time: 0, before: -1, hidden: false, level: 2 });
    h.advance(2.5);
  }
  e.health = 0;
  h.advance(tuning.BOSS_FALL + 0.1);
  expect(h.debug.state().portalOpen).toBe(true);
});

test('both shrines and a locked present draw, and the banners say what to do', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth = 1e9;
  h.advance(2.05);
  startShrines(h.state);
  const [survival, battle] = h.state.shrines;
  Object.assign(h.state.player, { x: survival!.x, y: survival!.y });
  h.advance(tuning.SHRINE_WAKE + 3 * STEP);
  expect(h.debug.banner().text).toBe('HOLD OUT');
  h.advance(tuning.SHRINE_SECONDS);
  expect(h.debug.banner().text).toBe('GOLDEN KEY');
  Object.assign(h.state.player, { x: battle!.x, y: battle!.y });
  h.advance(tuning.SHRINE_WAKE + tuning.HUNTER_WARN + 0.1);
  h.state.keys = 0;
  h.state.enemies.find((e) => e.elite)!.health = 0;
  h.advance(2 * STEP);
  const chest = h.state.chests.find((c) => c.locked)!;
  h.advance(4);
  Object.assign(h.state.player, { x: chest.x, y: chest.y });
  h.advance(2 * STEP);
  expect(h.debug.banner().text).toBe('LOCKED');
});
