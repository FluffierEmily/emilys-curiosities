// The sound of each game event, or null. A `switch` with no `default`: a new event type with no
// decision here fails the type check.
import { ITEMS } from '../game/items';
import type { GameEvent } from '../game/types';
import type { SoundId } from './sounds.ts';

export function soundOf(event: GameEvent): SoundId | null {
  switch (event.type) {
    case 'chestSpawned':
      return 'chest';
    case 'itemFound': {
      const tier = ITEMS[event.item].tier;
      return tier === 'legendary' ? 'itemLegendary' : tier === 'rare' ? 'itemRare' : 'itemCommon';
    }
    case 'treatDropped':
      return null;
    case 'healed':
      return 'treat';
    case 'revived':
      return 'revive';
    case 'blast':
      return 'curlBlast';
    case 'portalOpened':
      return 'portal';
    case 'fellThroughIce':
      return 'splash';
    case 'enemySank':
      return 'plop';
    case 'stageStarted':
      return 'warp';
    case 'lapCompleted':
      return 'fanfare';
    case 'clockBurst':
      return 'ring';
    case 'carWarned':
      return 'horn';
    case 'tramComing':
      return 'bell';
    case 'pumpBlast':
      return 'boom';
    case 'obstacleBroken':
      return 'snap';
    case 'threw':
      return 'throw';
    case 'enemyDefeated':
      return 'pop';
    case 'hurt':
      return 'hurt';
    case 'dashed':
      return 'dash';
    case 'curlStarted':
      return 'curlCharge';
    case 'curlReleased':
      return 'curlRelease';
    case 'gustStarted':
      return 'hail';
    case 'iceGivingWay':
      return 'creak';
    case 'enemiesPowered':
      return 'enemyPower';
    case 'leapReady':
      return 'leapReady';
    case 'leaped':
      return 'leap';
    case 'stabbed':
      return 'stab';
    case 'hunterComing':
      return event.kind === 'tinselSnake' ? 'huntSnake' : event.kind === 'yuleCat' ? 'huntCat' : 'huntKrampus';
    case 'hunterLeft':
      return null;
    case 'wrapped':
      return 'wrap';
    case 'catFooled':
      return 'purr';
    case 'chainReady':
      return 'leapReady';
    case 'chainThrown':
      return 'chain';
  }
}
