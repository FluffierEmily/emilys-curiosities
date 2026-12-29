import { expect, it } from 'vitest';
import { portalSpark, SPARK_COUNT } from '../../art/effects/portal';

it('pulls every spark of the portal inward until it starts again at the outside', () => {
  const far = (i: number, time: number) => {
    const s = portalSpark(i, time);
    return Math.hypot(s.x, s.y);
  };
  for (let i = 0; i < SPARK_COUNT; i++) {
    let restarts = 0;
    for (let time = 0; time < 10; time += 0.1) {
      const step = far(i, time + 0.1) - far(i, time);
      if (step <= 0) continue;
      // It fades out in the middle, and comes back at the outside.
      restarts++;
      expect(far(i, time)).toBeLessThan(12);
      expect(far(i, time + 0.1)).toBeGreaterThan(35);
    }
    expect(restarts).toBeGreaterThan(0);
  }
});
