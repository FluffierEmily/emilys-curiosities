// What the engine draws for a wolf in each state, and for each wagon of a tram.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { newWolf } from '../../game/wolf';
import { apps, Graphics, type Container } from '../engine/pixi-stub';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** The visible drawings within `reach` units of a place of the world. A body is drawn between two steps. */
function drawnAt(x: number, y: number, reach = 0.5): Graphics[] {
  const found: Graphics[] = [];
  const look = (c: Container) => {
    if (!c.visible) return;
    if (c instanceof Graphics && Math.abs(c.x - x) <= reach && Math.abs(c.y - y) <= reach) found.push(c);
    c.children.forEach(look);
  };
  look(apps[apps.length - 1]!.stage);
  return found;
}

test('a wolf has a drawing of its own when it runs, gets ready, leaps, and rests', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth = 1e9;
  const e = h.placeSnowman(150, 90);
  e.kind = 'wolf';
  const seen = new Set<unknown>();
  for (const state of ['run', 'ready', 'leap', 'rest'] as const) {
    Object.assign(e, { x: 150, y: 90, wolf: { ...newWolf(), state } });
    h.advance(STEP);
    const [g] = drawnAt(e.x, e.y, 6);
    expect(g, state).toBeDefined();
    seen.add(g!.context);
  }
  expect(seen.size).toBe(4);
});

test('every wagon of a tram is drawn, with a cab only at both ends', async () => {
  const h = await startHarness({ isolate: false });
  h.debug.visit('dresden', 600, 600);
  h.debug.showcase('tram');
  h.advance(STEP);
  const wagons = h.state.trams.find((t) => t.active)!.wagons;
  expect(wagons.length).toBeGreaterThanOrEqual(3);
  const looks = wagons.map((w) => drawnAt(w.x, w.y)[0]?.context);
  expect(looks).not.toContain(undefined);
  // A drawing follows the slope of the rails too, so only the ends are sure to differ.
  const [first, last] = [looks[0], looks[looks.length - 1]];
  expect(first).not.toBe(last);
  for (const middle of looks.slice(1, -1)) expect([first, last]).not.toContain(middle);
});
