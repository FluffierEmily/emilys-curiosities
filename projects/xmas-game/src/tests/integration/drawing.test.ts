import { vi } from 'vitest';
import { STEP } from '../../engine/clock';
import { hitLook } from '../../engine/effects';
import { type Biome, type EnemyKind, type Shot, tuning, type Zone } from '../../game';
import { newWolf } from '../../game/wolf';
import { apps, type Container, Graphics } from '../engine/pixi-stub';
import { type Harness, startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

// The effects for the eye: the shake and the red of a heavy hit, the flame, the trail of blood,
// the sparks of a pickup, and her turn to where she walks.

/** One shot of an elf hits her for `damage`. */
function shootHer(h: Harness, damage: number): void {
  const { x, y } = h.state.player;
  h.state.shots.push({ id: h.state.nextId++, kind: 'ornament', x, y, radius: 2, vx: 0, vy: 0, damage, life: 1 });
  h.advance(STEP);
}

/** The parts of the drawn picture, by their order on the stage. */
function picture() {
  const [, , world, , red, , health] = apps[0]!.stage.children as Container[] as [Container, Container, Container, Container, Container, Container, Container];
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

test('she turns straight to where she walks, with no drawing in between', async () => {
  const h = await startHarness();
  expect(h.debug.turn()).toBe(1);
  h.walk(1, 0, 0.5);
  expect(h.debug.turn()).toBe(0);
  const seen = new Set<number>();
  for (let i = 0; i < 20; i++) {
    h.walk(-1, 0, STEP);
    seen.add(h.debug.turn());
  }
  expect([...seen]).toEqual([2]);
});

/** How many drawings of her show while `move` runs for each of 40 steps. */
function drawingsOfHer(move: () => void): number {
  const { world } = picture();
  const seen = new Set<unknown>();
  for (let i = 0; i < 40; i++) {
    move();
    const her = everyGraphic(world).find((g) => g.zIndex !== 0 && g.visible) as Graphics;
    seen.add(her.context);
  }
  return seen.size;
}

test('her legs run in the four cardinal directions, and stop when she stands', async () => {
  const h = await startHarness();
  h.state.player.y = 100;
  for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
    h.walk(x, y, 0.5);
    expect(drawingsOfHer(() => h.walk(x, y, STEP))).toBe(8);
    h.advance(0.2);
    expect(drawingsOfHer(() => h.advance(STEP))).toBe(1);
  }
});

test('on a diagonal she runs in the closest cardinal direction', async () => {
  const h = await startHarness();
  for (const [x, y, turn] of [[3, 2, 0], [2, 3, 1], [-2, 3, 1], [-3, 2, 2], [-3, -2, 2], [-2, -3, 3], [2, -3, 3], [3, -2, 0]] as const) {
    h.walk(x, y, 0.5);
    expect(h.debug.turn()).toBe(turn);
    expect(drawingsOfHer(() => h.walk(x, y, STEP))).toBe(8);
  }
});

// What the engine draws for a wolf in each state, and for each wagon of a tram.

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
  // The light of a wagon lies on the ground, before the wagon in the list.
  const looks = wagons.map((w) => drawnAt(w.x, w.y).at(-1)?.context);
  expect(looks).not.toContain(undefined);
  // A drawing follows the slope of the rails too, so only the ends are sure to differ.
  const [first, last] = [looks[0], looks[looks.length - 1]];
  expect(first).not.toBe(last);
  for (const middle of looks.slice(1, -1)) expect([first, last]).not.toContain(middle);
});

// Every kind of enemy, shot, and hazard of each biome is drawn without a crash.

const scenes: Record<Biome, { shot: Shot['kind']; enemy: EnemyKind; zone: Zone['kind'] | null }> = {
  forest: { shot: 'ornament', enemy: 'gingerbread', zone: 'hail' },
  lake: { shot: 'clipboard', enemy: 'elf', zone: 'clock' },
  dresden: { shot: 'letter', enemy: 'form', zone: null },
  sandyHook: { shot: 'ornament', enemy: 'daggerElf', zone: null },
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

test('a hunter has an arrow while it comes, and a drawing in every state', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth = 1e9;
  h.debug.hunter('krampus');
  h.advance(STEP);
  expect(h.debug.events()).toContainEqual({ type: 'hunterComing', kind: 'krampus' });
  h.advance(tuning.HUNTER_WARN);
  expect(h.state.enemies.map((e) => e.kind)).toEqual(['krampus']);
  h.isolate();
  h.debug.showcase('hunters');
  h.advance(STEP);
  for (const e of h.state.enemies) {
    const lift = Math.round(e.hunt!.lift * 14);
    expect(drawnAt(e.x, e.y - lift, 6).length, `${e.kind} ${e.hunt!.state}`).toBeGreaterThan(0);
  }
});

test('each hunter off the screen has its own arrow, next to that of the one that comes', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth = 1e9;
  h.advance(STEP);
  const { world } = picture();
  // Other parts of the HUD turn a little, but none as far as these arrows.
  const angles = () =>
    apps[0]!.stage.children.filter((c) => (c as Container) !== world)
      .flatMap((c) => everyGraphic(c as Container))
      .filter((g) => g instanceof Graphics && g.visible && Math.abs(g.rotation) > 0.5).map((g) => g.rotation).sort((a, b) => a - b);
  expect(angles()).toEqual([]);
  for (const kind of ['krampus', 'oldFir'] as const) {
    h.debug.hunter(kind);
    h.advance(tuning.HUNTER_WARN + STEP);
  }
  const [krampus, fir] = h.state.enemies;
  const { x, y } = h.state.player;
  Object.assign(krampus, { x: x - 400, y });
  Object.assign(fir, { x, y: y + 400 });
  h.debug.hunter('yuleCat');
  h.state.hunterComing!.angle = -Math.PI / 4;
  h.advance(STEP);
  const shown = angles();
  expect(shown).toHaveLength(3);
  [-Math.PI / 4, Math.PI / 2, Math.PI].forEach((angle, i) => expect(Math.abs(shown[i])).toBeCloseTo(Math.abs(angle), 1));
  h.isolate();
  h.state.hunterComing = null;
  h.advance(STEP);
  expect(angles()).toEqual([]);
});

test('the hunters of every map have a drawing in everything they do', async () => {
  const h = await startHarness();
  h.state.player.health = h.state.player.maxHealth = 1e9;
  for (const biome of Object.keys(scenes) as Biome[]) {
    h.debug.visit(biome, 0, 0);
    h.isolate();
    h.debug.showcase('mapHunters');
    expect(h.state.enemies).toHaveLength(12);
    h.advance(STEP);
    for (const e of h.state.enemies) {
      expect(drawnAt(e.x, e.y - Math.round(e.hunt!.lift * 14), 6).length, `${e.kind} ${e.hunt!.state}`).toBeGreaterThan(0);
    }
  }
});

test('an enemy that hits her curled up has the stars of a daze over it, until the daze is over', async () => {
  const h = await startHarness();
  h.state.attackTimers.hail = Infinity;
  const e = h.placeSnowman(14, 0);
  h.placeSnowman(150, 0);
  h.keyDown('ShiftLeft');
  h.advance(0.5);
  expect(e.stun).toBeGreaterThan(0);
  expect(h.debug.effects().dazed).toBe(1);
  h.keyUp('ShiftLeft');
  h.advance(tuning.STUN_MAX);
  expect(h.debug.effects().dazed).toBe(0);
});
