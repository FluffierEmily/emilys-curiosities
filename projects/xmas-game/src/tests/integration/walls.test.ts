// Solid parts and water block her, her dash, snowmen, and snowballs. A gas roof blocks nothing.
import { vi } from 'vitest';
import {
  groundKindAt,
  levelOf,
  obstaclesNear,
  partsNear,
  tuning,
  type GameState,
  type Part,
  type Snowball,
} from '../../game';
import { maybeDropTreat } from '../../game/chests';
import { freeSpot } from '../../game/terrain';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(stopHarness);

/** A run on the real level of a biome, with nothing else on the field. */
async function onLevel(biome: GameState['biome'] = 'forest') {
  const h = await startHarness({ level: true });
  h.state.biome = biome;
  h.state.player.health = h.state.player.maxHealth = 1e9;
  h.state.fireTimer = 1e9;
  return h;
}

function partOf(state: GameState, kind: string): Part {
  return levelOf(state).parts.find((p) => p.kind === kind)!;
}

/** A column below the part, wide of the woodpile, where no obstacle stands within 30 units. */
function openColumnBelow(state: GameState, cabin: Part): number {
  const bottom = cabin.y + cabin.halfH;
  for (let x = cabin.x - cabin.halfW + 6; x < cabin.x + 20; x += 3) {
    if (obstaclesNear(state, x, bottom + 30, 30).length === 0) return x;
  }
  throw new Error('no open column below the cabin');
}

test('she walks into the wall of a cabin and stops at it', async () => {
  const h = await onLevel();
  const p = h.state.player;
  const cabin = partOf(h.state, 'cabin');
  const bottom = cabin.y + cabin.halfH;
  const x = openColumnBelow(h.state, cabin);
  p.x = x;
  p.y = bottom + p.radius + 25;
  // A second and a half of walk would carry her 90 units, through the cabin.
  h.walk(0, -1, 1.5);
  expect(p.y).toBeCloseTo(bottom + p.radius, 3);
  expect(p.x).toBeCloseTo(x, 3);
});

test('a dash ends at the wall', async () => {
  const h = await onLevel();
  const p = h.state.player;
  const cabin = partOf(h.state, 'cabin');
  const bottom = cabin.y + cabin.halfH;
  p.x = openColumnBelow(h.state, cabin);
  p.y = bottom + p.radius + 10;
  const startY = p.y;
  p.facingX = 0;
  p.facingY = -1;
  h.tap(1, 100, 500);
  h.advance(0.1);
  h.touchDown(2, 100, 500);
  h.advance(0.5);
  h.touchUp(2, 100, 500);
  expect(startY - p.y).toBeLessThan(tuning.DASH_DISTANCE);
  expect(p.y).toBeGreaterThanOrEqual(bottom + p.radius - 1e-6);
  expect(p.y).toBeLessThan(bottom + p.radius + 3);
});

test('a snowman behind a wall slides to the nearer corner and reaches her', async () => {
  const h = await onLevel();
  const p = h.state.player;
  const cabin = partOf(h.state, 'cabin');
  const left = cabin.x - cabin.halfW;
  // She stands below the left corner; the snowman stands straight behind the cabin.
  p.x = left + 12;
  p.y = cabin.y + cabin.halfH + 40;
  const e = h.placeSnowman(left + 17, cabin.y - cabin.halfH - 20);
  let farthestLeft = e.x;
  for (let i = 0; i < 100; i++) {
    h.advance(0.1);
    farthestLeft = Math.min(farthestLeft, e.x);
  }
  // It went along the top wall to the left corner (the right side is the woodpile), not to the right.
  expect(farthestLeft).toBeLessThan(left + 1);
  expect(Math.hypot(e.x - p.x, e.y - p.y)).toBeLessThan(e.radius + p.radius + 1);
});

test('a snowball ends at a wall', async () => {
  const h = await onLevel();
  const cabin = partOf(h.state, 'cabin');
  const x = openColumnBelow(h.state, cabin);
  const behind = h.placeSnowman(x, cabin.y - cabin.halfH - 12);
  const ball: Snowball = {
    id: h.state.nextId++,
    x,
    y: cabin.y + cabin.halfH + 20,
    radius: tuning.SNOWBALL_RADIUS,
    vx: 0,
    vy: -tuning.SNOWBALL_SPEED,
    damage: 1,
    pierce: 0,
    hitIds: [],
    life: 2,
  };
  h.state.snowballs.push(ball);
  h.advance(1);
  expect(h.state.snowballs).not.toContain(ball);
  expect(behind.health).toBe(1000);
  expect(ball.y).toBeGreaterThanOrEqual(cabin.y + cabin.halfH);
});

test('water blocks her walk and does not stop a snowball', async () => {
  const h = await onLevel();
  const p = h.state.player;
  // The river of the forest: the first column with 30 units of ground, then 20 of water, and no obstacle.
  let spot: { x: number; top: number } | null = null;
  for (let x = 100; x < 1100 && !spot; x += 10) {
    for (let y = 200; y < 400; y++) {
      if (groundKindAt(h.state, x, y) !== 'water') continue;
      const wet = [0, 5, 10, 15, 20].every((d) => groundKindAt(h.state, x, y + d) === 'water');
      const dry = groundKindAt(h.state, x, y - 30) !== 'water';
      if (wet && dry && obstaclesNear(h.state, x, y, 40).length === 0) spot = { x, top: y };
      break;
    }
  }
  if (!spot) throw new Error('no open bank of the river');
  p.x = spot.x;
  p.y = spot.top - 25;
  h.walk(0, 1, 1.5);
  expect(groundKindAt(h.state, p.x, p.y)).not.toBe('water');
  expect(p.y).toBeLessThan(spot.top + 1);
  expect(p.y).toBeGreaterThan(spot.top - 10);

  // A ball sent across the same water flies on.
  const ball: Snowball = {
    id: h.state.nextId++,
    x: spot.x + 20,
    y: spot.top - 5,
    radius: tuning.SNOWBALL_RADIUS,
    vx: 0,
    vy: tuning.SNOWBALL_SPEED,
    damage: 1,
    pierce: 0,
    hitIds: [],
    life: 2,
  };
  h.state.snowballs.push(ball);
  h.advance(0.25);
  expect(h.state.snowballs).toContain(ball);
  expect(ball.y).toBeGreaterThan(spot.top + 20);
});

test('the roof of a gas station blocks nothing', async () => {
  const h = await onLevel('suburb');
  const p = h.state.player;
  const roof = partOf(h.state, 'gasRoof');
  expect(roof.solid).toBe(false);
  // A row under the roof that no solid part crosses.
  let row: number | null = null;
  for (let y = roof.y - roof.halfH + 6; y <= roof.y + roof.halfH - 6 && row === null; y += 2) {
    const blocked = partsNear(h.state, roof.x, y, roof.halfW + 20).some(
      (q) => q.solid && Math.abs(q.y - y) < q.halfH + p.radius,
    );
    if (!blocked) row = y;
  }
  if (row === null) throw new Error('no open row under the roof');
  p.x = roof.x - roof.halfW - 15;
  p.y = row;
  h.walk(1, 0, 2.5);
  expect(p.x).toBeGreaterThan(roof.x + roof.halfW);
});

test('she walks through the passage of the crown gate, and its piers stop her', async () => {
  const h = await onLevel('dresden');
  const p = h.state.player;
  const gate = partOf(h.state, 'zwingerGate');
  const front = gate.y + gate.halfH;
  p.x = gate.x;
  p.y = front + 20;
  h.walk(0, -1, 1.2);
  expect(p.y).toBeLessThan(gate.y - gate.halfH);
  p.x = gate.x + gate.halfW - 10;
  p.y = front + 20;
  p.vx = p.vy = 0;
  h.walk(0, -1, 1.2);
  expect(p.y).toBeGreaterThan(front);
});

test('a chest or a treat never lands in a part', async () => {
  const h = await onLevel();
  const cabin = partOf(h.state, 'cabin');
  const outside = (x: number, y: number, r: number) =>
    Math.hypot(
      Math.max(Math.abs(x - cabin.x) - cabin.halfW, 0),
      Math.max(Math.abs(y - cabin.y) - cabin.halfH, 0),
    ) >= r;
  // A snowman that is defeated in the middle of the cabin drops its treat beside it.
  maybeDropTreat(h.state, cabin.x, cabin.y, 1e6);
  expect(h.state.treats).toHaveLength(1);
  const t = h.state.treats[0]!;
  expect(outside(t.x, t.y, tuning.TREAT_RADIUS)).toBe(true);
  const c = freeSpot(h.state, cabin.x, cabin.y, tuning.CHEST_RADIUS);
  expect(outside(c.x, c.y, tuning.CHEST_RADIUS)).toBe(true);
});
