import { dashPlayer, landsFree, walkPlayer, slidePlayer } from './terrain';
import { ICE_BROKEN, iceCodeAt } from './thin-ice';
import * as T from './tuning';
import type { GameState } from './types';

/**
 * Her walk on ice. Her speed (vx, vy) moves toward the input at a fixed rate, so a step
 * of any length gives the same result. The distance is the mean of the speed before and
 * after the step, which is exact for a straight change.
 */
export function iceWalk(
  state: GameState,
  mx: number,
  my: number,
  speed: number,
  dt: number,
): void {
  const p = state.player;
  const pushing = Math.hypot(mx, my) > 1e-6;
  const rate = speed / (pushing ? T.ICE_ACCEL_TIME : T.ICE_STOP_TIME);
  const wantX = mx * speed;
  const wantY = my * speed;
  const v0x = p.vx;
  const v0y = p.vy;
  const gx = wantX - v0x;
  const gy = wantY - v0y;
  const gap = Math.hypot(gx, gy);
  const most = rate * dt;
  if (gap <= most) {
    p.vx = wantX;
    p.vy = wantY;
  } else {
    p.vx = v0x + (gx / gap) * most;
    p.vy = v0y + (gy / gap) * most;
  }
  const dx = ((v0x + p.vx) / 2) * dt;
  const dy = ((v0y + p.vy) / 2) * dt;
  const bx = p.x;
  const by = p.y;
  walkPlayer(state, dx, dy);
  // An obstacle took part of the walk: her speed is what is left of it.
  if (Math.hypot(p.x - bx - dx, p.y - by - dy) > 1e-6) {
    p.vx = (p.x - bx) / dt;
    p.vy = (p.y - by) / dt;
  }
}

/**
 * A dash that starts on ice is a slide. When broken ice lies within the dash distance ahead
 * of her, and the point at that distance is whole ground and free, she first crosses the
 * hole as a dash does, and the slide goes on from there. Returns true if she crossed.
 */
export function crossHoleAhead(state: GameState): boolean {
  const p = state.player;
  if (state.ice === null) return false;
  const dist = T.DASH_DISTANCE;
  let hole = false;
  for (let d = 3; d <= dist && !hole; d += 3) {
    hole = iceCodeAt(state, p.x + p.facingX * d, p.y + p.facingY * d) === ICE_BROKEN;
  }
  if (!hole || !landsFree(state, p.x + p.facingX * dist, p.y + p.facingY * dist, p.radius)) return false;
  dashPlayer(state, p.facingX * dist, p.facingY * dist, dist);
  return true;
}

/**
 * One step of a slide. The input turns it by at most `SLIDE_STEER_DEGREES` a second. The
 * speed fades in a straight line, so the distance of the step is exact for any `dt`. The slide
 * ends when it is as slow as her walk (`walk`), and hands that velocity over. It ends also where
 * something stops it. Its direction at the end goes to `coast`. Returns the time of the step
 * that is left for her walk.
 */
export function slideStep(state: GameState, mx: number, my: number, walk: number, dt: number): number {
  const p = state.player;
  const speed = Math.hypot(p.vx, p.vy);
  if (speed < 1e-9) {
    p.vx = 0;
    p.vy = 0;
    p.slideTimer = 0;
    return dt;
  }
  let angle = Math.atan2(p.vy, p.vx);
  if (Math.hypot(mx, my) > 1e-6) {
    let diff = Math.atan2(my, mx) - angle;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const most = ((T.SLIDE_STEER_DEGREES * Math.PI) / 180) * dt;
    angle += Math.max(-most, Math.min(most, diff));
  }
  // The time left on the slide when it is down to her walking speed.
  const least = (walk / T.SLIDE_SPEED) * T.SLIDE_TIME;
  const used = Math.max(0, Math.min(dt, p.slideTimer - least));
  const before = p.slideTimer / T.SLIDE_TIME;
  p.slideTimer -= used;
  const after = p.slideTimer / T.SLIDE_TIME;
  const dist = T.SLIDE_SPEED * used * ((before + after) / 2);
  const ended = slidePlayer(state, Math.cos(angle) * dist, Math.sin(angle) * dist);
  const faded = p.slideTimer - least < 1e-9;
  const left = ended ? 0 : T.SLIDE_SPEED * after;
  p.vx = Math.cos(angle) * left;
  p.vy = Math.sin(angle) * left;
  if (!ended && !faded) return 0;
  p.slideTimer = 0;
  p.coastX = Math.cos(angle);
  p.coastY = Math.sin(angle);
  return ended ? 0 : dt - used;
}
