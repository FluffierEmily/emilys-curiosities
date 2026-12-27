import { EFFECT_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// The flame on an enemy that burns: four frames of one loop, A to D and then A again. The
// fire stands on the body's place of the enemy: two arms rise beside its head and meet above
// it in a crown of tongues, and the lower middle is open, so that the face stays readable.
// The tall tongue moves from the left to the right and back, and a tip that comes off rises
// as a spark. No outline: the edge is `ember`, which reads on snow.
// Each frame is 13 by 14 pixels, and the anchor is the middle of the base.

function flame(rows: string[]): Sprite {
  return { rows, palette: EFFECT_KEY, anchorX: 6, anchorY: 13 };
}

export const FLAME_A = flame([
  '.....E.......',
  '....ECE......',
  '....ECE......',
  '...ECCE...E..',
  '...ECGCE.ECE.',
  '.E.ECGGCEECCE',
  'ECECGyyGCCGCE',
  'ECGGC...CGGCE',
  'ECGC.....CGCE',
  '.ECC.....CGCE',
  '.ECC.....CCE.',
  'ECGC.....CCE.',
  'ECGC.....CGCE',
  '.EC.......CE.',
]);

export const FLAME_B = flame([
  '......E......',
  '.............',
  '.....EE...E..',
  '....ECCE.ECE.',
  '....ECGCEECE.',
  '..E.ECGGCCCE.',
  '.ECECGyyGGGCE',
  'ECGGC...CGGCE',
  'ECGC.....CGCE',
  'ECGC.....CCE.',
  '.ECC.....CCE.',
  '.ECC.....CGCE',
  'ECGC.....CGCE',
  '.EC.......CE.',
]);

export const FLAME_C = flame([
  '.........E...',
  '........ECE..',
  '........ECE..',
  '........ECCE.',
  '..E....ECGCE.',
  '.ECE.EECGGCE.',
  'ECCCECGGyyGCE',
  'ECGGC...CGGCE',
  '.ECC.....CGCE',
  '.ECC.....CGCE',
  'ECGC.....CCE.',
  'ECGC.....CCE.',
  'ECGC.....CGCE',
  '.EC.......CE.',
]);

export const FLAME_D = flame([
  '.............',
  '..........E..',
  '...E.........',
  '..ECE....E...',
  '..ECE.E.ECE..',
  '.ECCEECEECCE.',
  'ECGyCCGCCyGCE',
  'ECGGC...CGGCE',
  'ECGC.....CCE.',
  '.ECC.....CCE.',
  '.ECC.....CGCE',
  'ECGC.....CGCE',
  'ECGC.....CGCE',
  '.EC.......CE.',
]);
