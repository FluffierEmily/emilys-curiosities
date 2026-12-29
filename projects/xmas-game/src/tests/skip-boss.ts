import { BOSSES, tuning, type GameState } from '../game';

/** The end of the countdown with its boss beaten: the next step opens the portal. */
export function skipBoss(s: GameState): void {
  s.stageTime = Math.max(s.stageTime, tuning.STAGE_DURATION);
  s.boss = { kind: BOSSES[s.biome], state: 'beaten', time: 0, x: s.player.x, y: s.player.y };
}
