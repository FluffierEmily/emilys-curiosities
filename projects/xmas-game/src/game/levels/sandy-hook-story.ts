import type { Detail } from './level.ts';

// ---------------------------------------------------------------------------
// A winter day at low tide in Sandy Hook, told by the traces on the ground. Only the picture:
// nothing here blocks her.
// ---------------------------------------------------------------------------

type Pt = [number, number];

/** What the last tide left, along both shores. `east` and `west` are the shores from north to south. */
const tide = (east: Pt[], west: Pt[]): Detail[] => {
  const line = (shore: Pt[], inland: number): Pt[] => shore.map(([x, y], i) => [x + inland + (i % 2 === 0 ? 2 : -2), y]);
  return [
    { look: 'litter', of: 'seaweed', points: line(east, -17), spread: 4, count: 300 },
    { look: 'litter', of: 'shells', points: line(east, -13), spread: 11, count: 130 },
    { look: 'litter', of: 'seaweed', points: line(west, 9), spread: 3, count: 170 },
    { look: 'litter', of: 'shells', points: line(west, 8), spread: 6, count: 50 },
  ];
};

/** Two people and a dog walked from the parking lot up the beach to a bench. The dog went everywhere, and dug. */
const walk: Detail[] = [
  { look: 'groove', by: 'tire', points: [[904, 1086], [926, 1078], [936, 1058], [936, 1044]] },
  { look: 'prints', who: 'boot', points: [[930, 1036], [918, 992], [900, 948], [880, 912], [866, 868], [862, 800], [856, 740], [850, 696]] },
  { look: 'prints', who: 'boot', points: [[940, 1036], [928, 990], [910, 944], [890, 908], [874, 866], [870, 800], [864, 740], [856, 694]] },
  { look: 'prints', who: 'boot', points: [[846, 656], [836, 610], [822, 556], [806, 508], [782, 466], [758, 446], [734, 400], [718, 386]] },
  { look: 'prints', who: 'boot', points: [[852, 654], [842, 606], [828, 552], [814, 504], [790, 462], [764, 446], [740, 400], [724, 388]] },
  { look: 'prints', who: 'dog', points: [[948, 1034], [962, 1010], [944, 984], [916, 976], [926, 950], [910, 924], [872, 916], [884, 890], [880, 850], [858, 826], [874, 780], [872, 720], [860, 692]] },
  { look: 'prints', who: 'dog', points: [[838, 652], [848, 620], [826, 590], [830, 560], [808, 540], [812, 500], [778, 480], [768, 446]] },
  { look: 'picture', of: 'sandCircle', x: 958, y: 1002 },
];

/** Beside the neck children wrote on the sand, and gulls came for what they dropped. */
const neck: Detail[] = [
  { look: 'picture', of: 'heart', x: 912, y: 1160 },
  { look: 'prints', who: 'child', points: [[916, 1104], [912, 1120], [890, 1136], [884, 1160], [900, 1184], [926, 1186], [942, 1160], [930, 1134]] },
  { look: 'prints', who: 'gull', points: [[990, 1140], [976, 1128], [968, 1108], [978, 1088]] },
  { look: 'prints', who: 'gull', points: [[838, 1130], [826, 1108], [838, 1096]] },
  { look: 'litter', of: 'shells', points: [[960, 1180], [980, 1100]], spread: 14, count: 24 },
];

/** Horseshoe crabs crawled up to the line of the tide, and gulls walk from one to the next. */
const beach: Detail[] = (
  [
    [898, 930, 882, 924], [868, 700, 852, 704], [830, 590, 816, 594], [668, 262, 654, 264], [566, 190, 556, 194],
    [382, 420, 392, 424], [566, 772, 580, 768],
  ] as const
).flatMap(([x0, y0, x1, y1]): Detail[] => [
  { look: 'groove', by: 'drag', points: [[x0, y0], [x1, y1]] },
  { look: 'picture', of: 'horseshoeCrab', x: x1, y: y1 },
  { look: 'prints', who: 'gull', points: [[x1 - 4, y1 + 26], [x1 + 3, y1 + 18], [x1 - 1, y1 + 8]] },
]);

/** Far off the beach a ship lies on the bottom, and its planks have come in with the waves. */
const wreck: Detail[] = [
  { look: 'picture', of: 'wreck', x: 1132, y: 470 },
  { look: 'litter', of: 'planks', points: [[848, 616], [858, 664], [870, 740]], spread: 8, count: 11 },
  { look: 'litter', of: 'planks', points: [[1022, 356], [1036, 392]], spread: 8, count: 6 },
];

/** Grass grows on the bottom where the water is calm: in the bay, round the islands, and behind the bars. */
const meadows: Detail[] = (
  [
    [60, 440], [48, 600], [120, 660], [80, 900], [430, 640], [520, 760], [540, 690], [560, 940], [600, 980], [760, 960],
    [90, 230], [250, 330], [420, 620], [700, 1120], [560, 1160], [70, 1080], [1150, 330], [1100, 700], [960, 180], [700, 130],
  ] as const
).map(([x, y]) => ({ look: 'picture', of: 'eelgrass', x, y }));

/** The fort: soldiers walked from their houses to the parade ground, and to and fro on it. */
const fort: Detail[] = [
  { look: 'prints', who: 'boot', points: [[448, 362], [464, 372], [488, 374], [502, 376]] },
  { look: 'prints', who: 'boot', points: [[454, 436], [472, 442], [502, 440]] },
  { look: 'prints', who: 'boot', points: [[464, 508], [484, 514], [506, 504]] },
  ...[410, 424, 438, 452, 466].map((y): Detail => ({ look: 'prints', who: 'boot', points: [[532, y], [565, y], [598, y]] })),
  { look: 'prints', who: 'boot', points: [[646, 520], [640, 530], [628, 544]] },
  { look: 'picture', of: 'helipad', x: 788, y: 585 },
  { look: 'groove', by: 'tire', points: [[782, 760], [806, 750], [820, 728], [822, 700]] },
  { look: 'prints', who: 'boot', points: [[216, 200], [232, 214], [256, 220]] },
];

/** The deer go from the forest to the fort at night. They sleep under the hollies. */
const deer: Detail[] = [
  { look: 'prints', who: 'deer', points: [[640, 668], [626, 700], [634, 740], [660, 776], [700, 790], [738, 780]] },
  { look: 'prints', who: 'deer', points: [[812, 830], [800, 850], [812, 876], [832, 886]] },
  { look: 'prints', who: 'deer', points: [[300, 235], [330, 246], [360, 242], [384, 250], [410, 250]] },
  { look: 'picture', of: 'bed', x: 676, y: 700 },
  { look: 'picture', of: 'bed', x: 694, y: 716 },
  { look: 'prints', who: 'deer', points: [[380, 985], [350, 970], [322, 976], [296, 960], [268, 964]] },
  { look: 'prints', who: 'rabbit', points: [[520, 236], [546, 252], [580, 256], [606, 282]] },
  { look: 'litter', of: 'reeds', points: [[660, 300], [700, 350], [740, 440], [780, 530]], spread: 12, count: 44 },
  { look: 'litter', of: 'reeds', points: [[800, 620], [816, 660], [844, 780], [856, 880]], spread: 10, count: 36 },
  { look: 'litter', of: 'reeds', points: [[180, 214], [260, 262], [340, 306]], spread: 7, count: 24 },
];

/** The Highlands: a sled run down to the shore between the two homes. */
const highlands: Detail[] = [
  { look: 'prints', who: 'child', points: [[250, 1030], [262, 1040], [276, 1052]] },
  { look: 'groove', by: 'sled', points: [[278, 1063], [290, 1086], [298, 1108], [308, 1130], [322, 1141]] },
  { look: 'prints', who: 'child', points: [[336, 1139], [334, 1112], [312, 1086], [307, 1062], [286, 1056]] },
];

export const sandyHookStory = (east: Pt[], west: Pt[]): Detail[] => [
  ...meadows,
  ...tide(east, west),
  ...wreck,
  ...beach,
  ...neck,
  ...walk,
  ...fort,
  ...deer,
  ...highlands,
];
