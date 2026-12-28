import type { Detail } from './level.ts';

// ---------------------------------------------------------------------------
// A day on the frozen lake, told by the traces on it. Only the picture: nothing here blocks her or
// changes the ice. The marks on ice are light, never dark: a dark line on it is a crack, and a warning.
// ---------------------------------------------------------------------------

/** The fishers came over the pier and pulled their sled to the camp. Each hut has a way to its door. */
const fishers: Detail[] = [
  { look: 'prints', who: 'boot', points: [[590, 700], [574, 672], [580, 630], [594, 580], [600, 536]] },
  { look: 'groove', by: 'sled', points: [[612, 326], [640, 286], [690, 274], [740, 268], [786, 260], [812, 226], [840, 180], [884, 176], [926, 204], [950, 256], [956, 286]] },
  { look: 'prints', who: 'boot', points: [[606, 326], [632, 274], [688, 260], [736, 256], [782, 249], [804, 216], [830, 164], [890, 162], [940, 196], [962, 252], [968, 284]] },
  { look: 'prints', who: 'boot', points: [[880, 256], [896, 276], [922, 290], [944, 298]] },
  { look: 'prints', who: 'boot', points: [[970, 226], [972, 252], [968, 280]] },
  { look: 'prints', who: 'boot', points: [[1036, 296], [1008, 300], [980, 300]] },
  { look: 'prints', who: 'boot', points: [[1020, 396], [1040, 392], [1044, 370], [1046, 340], [1010, 318], [980, 308]] },
  { look: 'prints', who: 'boot', points: [[912, 392], [900, 350], [918, 322], [942, 308]] },
  { look: 'picture', of: 'fish', x: 906, y: 440 },
  { look: 'picture', of: 'fish', x: 968, y: 452 },
  { look: 'picture', of: 'fish', x: 1012, y: 148 },
  { look: 'picture', of: 'fish', x: 1110, y: 326 },
  { look: 'picture', of: 'fish', x: 788, y: 296 },
];

/** Beside the camp they swept a rink. */
const rink: Detail[] = [
  { look: 'picture', of: 'rink', x: 1036, y: 188 },
  { look: 'groove', by: 'skate', points: [[1002, 180], [1022, 172], [1050, 180], [1070, 196], [1052, 204], [1026, 196], [1004, 184]] },
  { look: 'groove', by: 'skate', points: [[1006, 202], [1034, 190], [1062, 176], [1072, 184], [1050, 200], [1020, 206]] },
];

/** Two skaters went from the pier round the west shore side by side, and turned a figure of eight. */
const skaters: Detail[] = [
  { look: 'groove', by: 'skate', points: [[576, 370], [566, 420], [548, 460], [520, 492], [486, 520], [458, 552], [444, 578]] },
  { look: 'groove', by: 'skate', points: [[570, 366], [558, 416], [540, 454], [512, 484], [478, 512], [450, 546], [436, 574]] },
  { look: 'groove', by: 'skate', points: [[520, 492], [496, 484], [492, 460], [512, 446], [534, 456], [536, 478], [516, 494], [500, 514], [506, 534], [528, 534], [536, 514], [520, 492]] },
  { look: 'groove', by: 'skate', points: [[776, 640], [766, 690], [742, 726]] },
  { look: 'groove', by: 'skate', points: [[768, 638], [758, 686], [734, 720]] },
];

/** A fox went from drift to drift behind the smell of the camp, and ate its fish on a skerry in the south. */
const fox: Detail[] = [
  { look: 'prints', who: 'fox', points: [[956, 442], [966, 480], [978, 524]] },
  { look: 'prints', who: 'fox', points: [[930, 616], [900, 640], [870, 670], [838, 694]] },
  { look: 'prints', who: 'fox', points: [[752, 730], [730, 770], [706, 802]] },
  { look: 'prints', who: 'fox', points: [[692, 846], [668, 872], [640, 912]] },
  { look: 'prints', who: 'fox', points: [[590, 906], [552, 926], [508, 956], [470, 990], [440, 996]] },
  { look: 'picture', of: 'fishBone', x: 436, y: 1004 },
  { look: 'picture', of: 'bed', x: 418, y: 968 },
];

/** Hares live on the drifts of the west, and birds rest on those in the east. */
const wildlife: Detail[] = [
  { look: 'prints', who: 'rabbit', points: [[428, 606], [398, 640], [366, 676], [318, 676], [268, 712], [218, 742], [206, 766]] },
  { look: 'prints', who: 'rabbit', points: [[326, 794], [336, 836], [322, 880]] },
  { look: 'prints', who: 'rabbit', points: [[276, 852], [250, 884], [238, 930]] },
  { look: 'prints', who: 'bird', points: [[984, 736], [1006, 752], [1020, 778], [1008, 792]] },
  { look: 'prints', who: 'bird', points: [[1094, 562], [1112, 590], [1118, 616], [1108, 644], [1086, 672]] },
  { look: 'prints', who: 'bird', points: [[930, 838], [954, 858], [984, 862]] },
  { look: 'litter', of: 'berries', points: [[1088, 1018]], spread: 11, count: 10 },
  { look: 'prints', who: 'bird', points: [[1050, 980], [1062, 1002], [1086, 1022]] },
];

/** What froze in the thick ice: air under the lanes, and a school of fish below the west shore. */
const below: Detail[] = (
  [
    ['bubbles', 638, 452], ['bubbles', 440, 700], ['bubbles', 800, 624], ['bubbles', 640, 776], ['bubbles', 1100, 252],
    ['fish', 484, 734], ['fish', 508, 748], ['fish', 470, 754], ['fish', 656, 410], ['fish', 644, 500], ['fish', 416, 560],
  ] as const
).map(([of, x, y]) => ({ look: 'picture', of, x, y }));

export const lakeStory: Detail[] = [...below, ...fishers, ...rink, ...skaters, ...fox, ...wildlife];
