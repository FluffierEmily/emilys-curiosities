import { ITEM_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

/**
 * Ricky and Blue: the two orange cats, each curled up like a shrimp and asleep. Each has
 * its head in front of its body, with pink ears and closed eyes, stripes on its back, and
 * its tail round its body. Each cat is three layers with an outline: tail, body, and head.
 * The cat in front is the lighter one.
 * The anchor is the middle of the picture.
 */
export const RICKY_BLUE: Sprite = {
  rows: [
    '................................',
    '................................',
    '..........oooo..................',
    '.......ooocctcooo...............',
    '.....ooctcCCtCCCCoo.............',
    '....occCCtCCtCCCtCCoo...........',
    '...octtCCtCCtCCtCCCCooo.........',
    '..oocCCtCoCCCCCCCCttCoto........',
    '..oCoCCCoCoCCCCCCtCCCoto........',
    '.oCHCoooCHCoCCCCCCCCttoCo.......',
    'oCcHCCCCCHCtoCCCCtttttoCo.......',
    'occCCtCtCCCtoCCCCCCttoCCo.......',
    'ocCCCCCCCCCtoCCCCCCttotto.......',
    'oCoCoCCCoCotoCCCCooooCto........',
    'oCCoCmmmCoCtoCooommCmooo........',
    '.oCCmmHmmCtooomCmccCccccoo......',
    '..oCCmmmttoommccCccCcccCccoo....',
    '...oooooooomCCccCccCccCccccooo..',
    '.........oomccCcoccccccccCCcoCo.',
    '.........ococccococcccccCcccoCo.',
    '........ocHcooocHcoccccccccCCoco',
    '.......occHcccccHcCoccccCCCCCoco',
    '.......occccCcCcccCoccccccCCocco',
    '.......occccccccccCoccccccCCoCCo',
    '.......ocococccocoCoccccCCCocCo.',
    '.......occocmmmcocCocccCCCoccco.',
    '........occmmHmmcCoCCCCCooccco..',
    '.........occmmmCCoCCCoooCCCco...',
    '..........ooooooooooocccCCoo....',
    '.................oCCccccoo......',
    '..................oooooo........',
    '................................',
  ],
  palette: ITEM_KEY,
  anchorX: 16,
  anchorY: 16,
};
