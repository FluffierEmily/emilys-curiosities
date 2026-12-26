// The drawings of the buildings of Dresden. The kit of shared shapes is in dresden-kit.ts.
import type { PartKind } from '../../game/types.ts';
import { LANDMARK_ART } from './dresden-landmarks.ts';
import { TOWN_ART } from './dresden-town.ts';
import { ZWINGER_ART } from './dresden-zwinger.ts';
import type { BuildingDrawer } from './types.ts';

export const DRESDEN_ART: Partial<Record<PartKind, BuildingDrawer>> = { ...LANDMARK_ART, ...ZWINGER_ART, ...TOWN_ART };
