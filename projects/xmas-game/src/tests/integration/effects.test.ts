// The effects for the eye: the shake and the red of a heavy hit, the flame, the trail of blood,
// the sparks of a pickup, and her turn to where she walks.
import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { hitLook } from '../../engine/effects';
import { apps, type Container } from '../engine/pixi-stub';
import { startHarness, stopHarness, type Harness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** One shot of an elf hits her for `damage`. */
function shootHer(h: Harness, damage: number): void {
  const { x, y } = h.state.player;
  h.state.shots.push({ id: h.state.nextId++, kind: 'ornament', x, y, radius: 2, vx: 0, vy: 0, damage, life: 1 });
  h.advance(STEP);
}

/** The parts of the drawn picture, by their order on the stage. */
function picture() {
  const [, world, red, , health] = apps[0]!.stage.children as [Container, Container, Container, Container, Container];
  return { world, red, health };
}

/** The opacity of the red over the field, as drawn. */
function redness(): number {
  const { red } = picture();
  return red.visible ? red.alpha : 0;
}

/** Whether the field moves and is red in the next half second. She stands still, so only a shake moves it. The HUD never moves. */
function shakes(h: Harness): { sideways: boolean; upright: boolean; red: boolean } {
  const { world, health } = picture();
  const xs = new Set<number>();
  const ys = new Set<number>();
  const hud = new Set<string>();
  let red = false;
  for (let i = 0; i < 30; i++) {
    xs.add(world.x);
    ys.add(world.y);
    hud.add(`${health.x},${health.y}`);
    red ||= redness() > 0;
    h.advance(STEP);
  }
  expect(hud.size).toBe(1);
  return { sideways: xs.size > 1, upright: ys.size > 1, red };
}

/** Every drawing in `c`, at any depth. */
function everyGraphic(c: Container): Container[] {
  return c.children.flatMap((child) => [child, ...everyGraphic(child)]);
}

const STILL = { sideways: false, upright: false, red: false };

test('more than 15 damage in under 2 seconds shakes the screen and flickers red, and then both end', async () => {
  const h = await startHarness();
  shootHer(h, 8);
  expect(shakes(h)).toEqual(STILL);
  shootHer(h, 8);
  expect(h.debug.effects().heavyHits).toBe(1);
  expect(shakes(h)).toEqual({ sideways: true, upright: true, red: true });
  h.advance(0.5);
  expect(shakes(h)).toEqual(STILL);
});

test('15 damage does not shake the screen, and neither does 16 over more than 2 seconds', async () => {
  const h = await startHarness();
  shootHer(h, 15);
  expect(shakes(h)).toEqual(STILL);
  h.advance(2);
  shootHer(h, 8);
  h.advance(2);
  shootHer(h, 8);
  expect(shakes(h)).toEqual(STILL);
  expect(h.debug.effects().heavyHits).toBe(0);
});

test('a heavy hit flashes red at most 3 times, and with reduced motion nothing moves or flickers', () => {
  const reds = Array.from({ length: 100 }, (_, i) => hitLook(i * 10).red);
  expect(reds.filter((r, i) => r > 0 && r > (reds[i - 1] ?? 0) && r >= (reds[i + 1] ?? 0)).length).toBeLessThanOrEqual(3);
  const calm = Array.from({ length: 100 }, (_, i) => hitLook(i * 10, true));
  expect(calm.every((l) => l.x === 0 && l.y === 0)).toBe(true);
  expect(calm.every((l, i) => i === 0 || l.red <= calm[i - 1]!.red)).toBe(true);
});

test('two heavy hits in one second flash red at most 3 times', async () => {
  const h = await startHarness();
  const reds: number[] = [];
  for (let i = 0; i < 60; i++) {
    if (i === 0 || i === 24) shootHer(h, 16);
    else h.advance(STEP);
    reds.push(redness());
  }
  // A flash starts where the red begins to grow.
  const grows = reds.map((r, i) => r > (reds[i - 1] ?? 0));
  const flashes = grows.filter((g, i) => g && !grows[i - 1]).length;
  expect(h.debug.effects().heavyHits).toBe(2);
  expect(flashes).toBeGreaterThan(0);
  expect(flashes).toBeLessThanOrEqual(3);
});

test('with reduced motion a heavy hit does not move the field', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const h = await startHarness();
  shootHer(h, 16);
  expect(shakes(h)).toEqual({ ...STILL, red: true });
});

test('a pause in a heavy hit shows the field at rest', async () => {
  const h = await startHarness();
  h.advance(STEP);
  const { world } = picture();
  const rest = [world.x, world.y];
  shootHer(h, 16);
  h.advance(STEP);
  expect(redness()).toBeGreaterThan(0);
  h.engine.setPaused(true);
  expect(redness()).toBe(0);
  expect([world.x, world.y]).toEqual(rest);
});

test('a snowman that burns shows a flame, and one that bleeds leaves a trail as it walks', async () => {
  const h = await startHarness();
  h.giveItem('airFryer');
  h.giveItem('razor');
  const s = h.placeSnowman(0, 80);
  h.advance(0.6);
  h.state.fireTimer = Infinity;
  expect(h.debug.effects()).toMatchObject({ burning: 1, bleeding: 1 });
  // Its body, the flame, and the drops are drawn at one place.
  const there = everyGraphic(picture().world).filter((g) => g.visible && Math.hypot(g.x - s.x, g.y - s.y) <= 1.5);
  expect(there).toHaveLength(3);
  h.advance(1.5);
  expect(h.debug.effects().spots).toBeGreaterThanOrEqual(3);
  h.advance(12);
  expect(h.debug.effects()).toMatchObject({ burning: 0, bleeding: 0, spots: 0 });
});

test('a pickup throws sparks, and they are gone after a second', async () => {
  const h = await startHarness();
  h.giveItem('mocha');
  h.advance(STEP);
  expect(h.debug.effects().sparks).toBeGreaterThan(10);
  h.advance(1);
  expect(h.debug.effects().sparks).toBe(0);
});

test('she turns to where she walks, through the drawings in between', async () => {
  const h = await startHarness();
  expect(h.debug.turn()).toBe(3);
  h.walk(1, 0, 0.5);
  expect(h.debug.turn()).toBe(0);
  const seen = new Set<number>();
  for (let i = 0; i < 20; i++) {
    h.walk(-1, 0, STEP);
    seen.add(h.debug.turn());
  }
  expect(h.debug.turn()).toBe(6);
  expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
});
