import { SPRITE_KEY } from '../palette.ts';
import type { Sprite } from '../sprite.ts';

// Her, standing, drawn once for each 30 degrees of the way that she faces: straight black
// hair with a fringe, a white suit over a red shirt, black shoes, and the red scarf. The
// gold heart of her necklace shows only when she faces the viewer.
//
// The light comes from the upper left on every turn. So the shine of her hair stays at the
// upper left while her face moves across her head, and a turn to the left is not the mirror
// of a turn to the right: her face is in the light when she looks left, and in the shade when
// she looks right.
//
// The tail of the scarf trails behind her: opposite to the way that she faces. When she faces
// the viewer, it is behind her and only its end shows. When she faces away, it hangs over her
// back. From the back, her hair falls over her shoulders and covers the upper half of the scarf.
//
// Every turn has the same size, 21 by 18 pixels, and the same anchor, so that she turns in
// place without a jump. The anchor is the middle of her body, 5 pixels above the soles of
// her shoes. Without the tail she is at most 12 pixels wide: the other columns are room for it.

function turn(rows: string[]): Sprite {
  return { rows, palette: SPRITE_KEY, anchorX: 10, anchorY: 12 };
}

/** Right, in profile: one eye, and the nose. Her back is in the light, and the tail flies level to the left. */
const TURN_0 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKoKKKsSo.....',
  '.....oKKKoKKSKSSo....',
  '.....oKKKoKKsSso.....',
  '.oooooKKKqqRRRro.....',
  'oqqRRRrRRRRRRrro.....',
  '.orrRrroWWWwwo.......',
  '..ooooooWWWwwo.......',
  '.......oWwWwwo.......',
  '.......oWwSwwo.......',
  '........oWWwo........',
  '........oWWwo........',
  '........oWWwo........',
  '........oKKKKo.......',
  '........oooooo.......',
]);

/** Right and a little down: both eyes at the right of her face, and one lapel with the heart at the edge. The tail rises to the left. */
const TURN_1 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKKKSSSSo.....',
  '.oo..oKKKKSKSKso.....',
  'oqRoooKKKKsSSSso.....',
  'orRRRRKqqRRRRRro.....',
  '.oorrRRRRRRRrrro.....',
  '...oooooWWWWGro......',
  '.......oWWwWrwo......',
  '.......oWWwWwwo......',
  '.......oWSWWwwo......',
  '.......oWwowo........',
  '.......oWwowo........',
  '.......oWwowo........',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Down and a little right: her face a pixel to the right, and no hair at its far side. The tail is a short flag behind her shoulder, at the left. */
const TURN_2 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKKKSSSSSKo.....',
  '..oo.oKKSKSSSKSo.....',
  '.oqRooKKsSSSSSso.....',
  '.orRRRqqqRRRRRro.....',
  '..oorRRRRRRRrrro.....',
  '....oooWWWGrGwo......',
  '......oWwWrGrwo......',
  '......oWwWWWwwo......',
  '......oSWWWWwso......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Down: she faces the viewer. The tail is behind her, and only its end shows at the left. */
const TURN_3 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKKSSSSSKKo.....',
  '.....oKSKSSSKsKo.....',
  '...o.oKsSSSSssKo.....',
  '..oqooqqqRRRRRro.....',
  '..orRRRRRRRRrrro.....',
  '...ooooWWGrGWwo......',
  '......oWwrGrwwo......',
  '......oWwWWWwwo......',
  '......oSWWWWwso......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Down and a little left: as turn 2 the other way round, with her face in the light. */
const TURN_4 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKSSSSSKKKo.....',
  '.....oSKSSSKSKKo.oo..',
  '.....oSSSSSSsKKooqRo.',
  '.....oqqqRRRRRrRRRro.',
  '.....oRRRRRRrrrRroo..',
  '......oWGrGWWwooo....',
  '......oWrGrWwwo......',
  '......oWwWWWwwo......',
  '......oSWWWWwso......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Left and a little down: as turn 1 the other way round, with her face and her far leg in the light. */
const TURN_5 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oSSSSKKKKKo.....',
  '.....oSKSKSKKKKo..oo.',
  '.....oSSSSsKKKKoooqRo',
  '.....oqqqRRRRRKRRRRro',
  '.....oRRRRRRRRrRrroo.',
  '......orGWWWwooooo...',
  '......oWrWwWwo.......',
  '......oWWWwWwo.......',
  '......oWWWWSwo.......',
  '........oWoWwo.......',
  '........oWoWwo.......',
  '........oWoWwo.......',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Left, in profile: her face and her chest are in the light, and the tail flies level to the right. */
const TURN_6 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oSSKKKoKKKo.....',
  '....oSSKSKKoKKKo.....',
  '.....oSSsKKoKKKo.....',
  '.....oqqRRRRKKKooooo.',
  '.....oqRRRRRRRrRRRRro',
  '.......oWWWwworrRrro.',
  '.......oWWWwwoooooo..',
  '.......oWwWwwo.......',
  '.......oWwSwwo.......',
  '........oWWwo........',
  '........oWWwo........',
  '........oWWwo........',
  '.......oKKKKo........',
  '.......oooooo........',
]);

/** Left and a little up, a three-quarter back: a strip of cheek 1 pixel wide, but no eye and no nose. The tail is half as long as in profile and falls beside her right shoulder, and her far foot shows behind the near one. */
const TURN_7 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKKKKoKKo.....',
  '.....oSkKKKKoKKo.....',
  '.....oSKKKKKoKKo.....',
  '.....oqRRKKKoKKoo....',
  '.....oqRRRRRRRrRRo...',
  '.......oWWWWworRRro..',
  '.......oWWwWwoorrro..',
  '.......oWWwWwo.ooo...',
  '.......oWSwWwo.......',
  '........oWWwo........',
  '........oWWwo........',
  '........oWWKo........',
  '.......oKKKo.........',
  '.......ooooo.........',
]);

/** Up and a little left, halfway between turn 7 and turn 9: one pixel of cheek, the parting of her hair 1 pixel right of the middle, the far shoulder drawn in, and the feet 1 pixel to the left. The tail falls across the right of her back. */
const TURN_8 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKKKoKKKo.....',
  '.....oKkKKKoKKKo.....',
  '.....oSKKKKoKKKo.....',
  '.....oqKKKKoKKKo.....',
  '.....oqRRRRRRrKo.....',
  '......oWWWRRro.......',
  '......oWWwWRRro......',
  '......oWWwWWRRro.....',
  '......oWSwWWwoo......',
  '.......oWwowo........',
  '.......oWwowo........',
  '.......oWwowo........',
  '......oKKKoKo........',
  '......ooooooo........',
]);

/** Up: only hair, parted in the middle, which falls over her shoulders. The tail hangs down the middle of her back. */
const TURN_9 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKKoKKKKo.....',
  '.....oKkKKoKKKKo.....',
  '.....oKKKKoKKKKo.....',
  '.....oKKKKoKKKKo.....',
  '.....oKqRRRRRrKo.....',
  '......oWWRRrWwo......',
  '......oWwRRrwwo......',
  '......oWwRRrwwo......',
  '......oSWWrWwso......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oWwoWwo.......',
  '.......oKKoKKo.......',
  '.......ooooooo.......',
]);

/** Up and a little right: as turn 8 the other way round, with the cheek in the shade and the far leg in the light. */
const TURN_10 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKkKoKKKKKo.....',
  '.....oKkKoKKKKKo.....',
  '.....oKKKoKKKKso.....',
  '.....oKKKoKKKKRo.....',
  '.....oKqRRRRRrro.....',
  '.......oRRrWWwo......',
  '......oRRrWwWwo......',
  '.....oqRrWWwWwo......',
  '......ooWWWwSwo......',
  '........oWoWwo.......',
  '........oWoWwo.......',
  '........oWoWwo.......',
  '........oKoKKKo......',
  '........ooooooo......',
]);

/** Right and a little up: as turn 7 the other way round, with the cheek in the shade. */
const TURN_11 = turn([
  '.......ooooooo.......',
  '......oKkkkKKKo......',
  '.....oKkkKKKKKKo.....',
  '.....oKkKKKKKKKo.....',
  '.....oKKoKKKKKKo.....',
  '.....oKKoKKKKKSo.....',
  '.....oKKoKKKKKso.....',
  '....ooKKoKKKRRro.....',
  '...oqRrRRRRRRRro.....',
  '..oqRRroWWWWwo.......',
  '..orrrooWWwWwo.......',
  '...ooo.oWWwWwo.......',
  '.......oWWwSwo.......',
  '........oWWwo........',
  '........oWWwo........',
  '........oKWwo........',
  '.........oKKKo.......',
  '.........ooooo.......',
]);

/**
 * Her 12 turns. Entry k faces k times 30 degrees, clockwise on the screen from the right:
 * 0 right, 3 down (she faces the viewer), 6 left, and 9 up (the viewer sees her back).
 */
export const PLAYER_TURNS: Sprite[] = [
  TURN_0,
  TURN_1,
  TURN_2,
  TURN_3,
  TURN_4,
  TURN_5,
  TURN_6,
  TURN_7,
  TURN_8,
  TURN_9,
  TURN_10,
  TURN_11,
];

/** Her, facing the viewer: the turn for a menu, and for a picture of her alone. */
export const PLAYER: Sprite = TURN_3;
