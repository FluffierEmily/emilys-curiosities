// The drawing of each kind of building, by kind. A kind without a drawing is not here.
import type { PartKind } from '../../game/types.ts';
import { DRESDEN_ART } from './dresden.ts';
import { HOMES_ART } from './homes.ts';
import { SANDY_HOOK_ART } from './sandy-hook.ts';
import type { BuildingDrawer } from './types.ts';

export const BUILDING_ART: Partial<Record<PartKind, BuildingDrawer>> = { ...DRESDEN_ART, ...HOMES_ART, ...SANDY_HOOK_ART };
