import { ITEMS, type ItemEffect } from '../game/items';
import * as T from '../game/tuning';
import type { ItemId } from '../game/types';

const percent = (value: number) => `${Math.round(value * 100)}%`;
const times = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** One short line for an effect, built from its numbers so that a tuning change shows. */
export function effectText(effect: ItemEffect): string {
  const parts: string[] = [];
  if (effect.moveSpeed) parts.push(`+${percent(effect.moveSpeed)} move speed`);
  if (effect.maxHealth) parts.push(`+${effect.maxHealth} max health`);
  else if (effect.heal) parts.push(`Heals ${effect.heal} health`);
  if (effect.damage) parts.push(`+${percent(effect.damage)} damage`);
  if (effect.fireRate) parts.push(`+${percent(effect.fireRate)} fire rate`);
  if (effect.knockback) parts.push(`Snowballs push enemies back`);
  if (effect.dashCharges) parts.push(`+${effect.dashCharges} dash ${times(effect.dashCharges, 'charge', 'charges')}`);
  if (effect.pierce) parts.push(`Snowballs pierce ${effect.pierce} ${times(effect.pierce, 'enemy', 'enemies')}`);
  if (effect.regen) parts.push(`+${effect.regen} health a second`);
  if (effect.revives) {
    parts.push(effect.revives === 1 ? 'Revive once with full health' : `Revive ${effect.revives} times with full health`);
  }
  if (effect.burn) parts.push(`Snowballs set enemies on fire for ${T.BURN_TIME} seconds: ${percent(effect.burn)} of a hit each second`);
  if (effect.bleed) parts.push(`Snowballs make enemies bleed for ${T.BLEED_TIME} seconds: ${percent(effect.bleed)} of a hit each second`);
  if (effect.extraBalls) parts.push(`+${effect.extraBalls} ${times(effect.extraBalls, 'snowball', 'snowballs')} each throw`);
  if (effect.blast) {
    parts.push(
      `The curl is a blast: +${percent(effect.blast * T.BLAST_REACH_PER_COPY)} reach, +${percent(T.BLAST_FORCE_BONUS)} force`,
    );
  }
  return parts.join(', ');
}

export function itemEffectText(id: ItemId): string {
  return effectText(ITEMS[id].effect);
}
