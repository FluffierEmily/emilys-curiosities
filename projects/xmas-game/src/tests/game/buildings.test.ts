// @vitest-environment node
import { createGame, nearestRoad, partsNear, roadAt, tuning } from '../../game';
import type { Biome, GameState, Part } from '../../game';

function game(biome: Biome, clearX = 0, clearY = 0): GameState {
  const s = createGame(1);
  s.biome = biome;
  s.clearX = clearX;
  s.clearY = clearY;
  s.player.x = clearX;
  s.player.y = clearY;
  return s;
}

/** A copy of the parts near the arrival spot: `partsNear` reuses its list. */
function around(s: GameState, range: number): Part[] {
  return partsNear(s, s.clearX, s.clearY, range).slice();
}

/** Distance from a point to the base of a part. */
function distance(p: Part, x: number, y: number): number {
  return Math.hypot(
    Math.max(0, Math.abs(x - p.x) - p.halfW),
    Math.max(0, Math.abs(y - p.y) - p.halfH),
  );
}

const BIOMES: Biome[] = ['dresden', 'suburb'];

describe('buildings', () => {
  test('the same arrival spot gives the same parts, and a new spot moves them', () => {
    for (const biome of BIOMES) {
      const a = around(game(biome, 10, 20), 700);
      const b = around(game(biome, 10, 20), 700);
      expect(b).toEqual(a);
      const moved = around(game(biome, 110, -40), 700);
      expect(moved.length).toBe(a.length);
      for (let i = 0; i < a.length; i++) {
        expect(moved[i]!.id).toBe(a[i]!.id);
        expect(moved[i]!.x - a[i]!.x).toBeCloseTo(100, 6);
        expect(moved[i]!.y - a[i]!.y).toBeCloseTo(-60, 6);
      }
    }
    expect(partsNear(game('forest'), 0, 0, 900)).toHaveLength(0);
    expect(partsNear(game('lake'), 0, 0, 900)).toHaveLength(0);
  });

  test('no solid part and no road within 70 units of the arrival spot', () => {
    for (const biome of BIOMES) {
      for (const [cx, cy] of [[0, 0], [37, -911], [-250, 123]] as const) {
        const s = game(biome, cx, cy);
        for (const p of around(s, 200)) {
          if (p.solid) expect(distance(p, cx, cy)).toBeGreaterThanOrEqual(70);
        }
        for (let a = 0; a < 360; a += 10) {
          for (const r of [0, 35, 70]) {
            const rad = (a * Math.PI) / 180;
            expect(roadAt(s, cx + Math.cos(rad) * r, cy + Math.sin(rad) * r)).toBe(false);
          }
        }
      }
    }
  });

  test('no two solid parts overlap and every gap is 0 or at least 28', () => {
    for (const biome of BIOMES) {
      for (const [cx, cy] of [[0, 0], [123, -77]] as const) {
        const s = game(biome, cx, cy);
        const range = biome === 'dresden' ? 1000 : 600;
        const solid = around(s, range).filter((p) => p.solid);
        expect(solid.length).toBeGreaterThan(9);
        for (let i = 0; i < solid.length; i++) {
          for (let j = i + 1; j < solid.length; j++) {
            const a = solid[i]!;
            const b = solid[j]!;
            const gx = Math.abs(a.x - b.x) - a.halfW - b.halfW;
            const gy = Math.abs(a.y - b.y) - a.halfH - b.halfH;
            expect(gx < -1e-6 && gy < -1e-6, `${a.id} overlaps ${b.id}`).toBe(false);
            // A slit exists where the two overlap along one axis.
            const gap = gy < -1e-6 ? gx : gx < -1e-6 ? gy : 99;
            const ok = Math.abs(gap) < 1e-6 || gap >= tuning.MIN_PART_GAP - 1e-6;
            expect(ok, `${a.id} and ${b.id}: gap ${gap}`).toBe(true);
          }
        }
      }
    }
  });

  test('neighbouring districts have different landmarks', () => {
    const s = game('dresden', 15, -30);
    const kindAt = (i: number, j: number): string => {
      const x = s.clearX + i * tuning.DISTRICT_SIZE;
      const y = s.clearY + j * tuning.DISTRICT_SIZE;
      const parts = partsNear(s, x, y - 160, 120);
      const first = parts.find((p) => p.id.startsWith(`dresden:${i}:${j}`));
      return first ? (first.kind === 'zwingerWall' ? 'zwinger' : first.kind) : 'none';
    };
    expect(kindAt(0, 0)).toBe('frauenkirche');
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        expect(kindAt(i, j)).not.toBe('none');
        expect(kindAt(i + 1, j)).not.toBe(kindAt(i, j));
        expect(kindAt(i, j + 1)).not.toBe(kindAt(i, j));
      }
    }
  });

  test('the forest has no road', () => {
    expect(nearestRoad(game('forest'), 0, 0)).toBeNull();
  });
});
