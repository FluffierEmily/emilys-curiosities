// The drawings of the homes, shops, and huts, and of the small things round them. The houses
// are in homes-houses.ts, the strip mall and the gas station in homes-shops.ts, the woodpile,
// the log, the boat, the fence, the swing set, and the bench in homes-yard.ts, the Christmas figures
// and the gates in homes-decor.ts, all Christmas lights in homes-lights.ts, and the pieces that
// they share in homes-kit.ts.
import type { PartKind } from '../../game/types.ts';
import { HOUSES_ART } from './homes-houses.ts';
import { DECOR_ART } from './homes-decor.ts';
import { SHOPS_ART } from './homes-shops.ts';
import { YARD_ART } from './homes-yard.ts';
import type { BuildingDrawer } from './types.ts';

export const HOMES_ART: Partial<Record<PartKind, BuildingDrawer>> = { ...HOUSES_ART, ...SHOPS_ART, ...YARD_ART, ...DECOR_ART };
