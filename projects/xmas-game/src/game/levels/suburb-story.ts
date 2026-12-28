import type { Detail } from './level.ts';

// ---------------------------------------------------------------------------
// A snow day in the suburb, told by the traces on the ground. Only the picture: nothing here blocks
// her. Nothing small and pale lies on the asphalt, where the nails are, and nothing round and green.
// ---------------------------------------------------------------------------

/** The dead end belongs to the children: they drew on it, and pulled their sleds from there to the field. */
const deadEnd: Detail[] = [
  { look: 'picture', of: 'hopscotch', x: 262, y: 922 },
  { look: 'picture', of: 'chalkSun', x: 318, y: 908 },
  { look: 'picture', of: 'chalkFlower', x: 314, y: 948 },
  { look: 'prints', who: 'child', points: [[166, 984], [140, 1004], [124, 1030], [118, 1060]] },
  { look: 'groove', by: 'sled', points: [[172, 994], [150, 1014], [136, 1040], [126, 1072], [130, 1108], [118, 1150], [128, 1184]] },
  { look: 'groove', by: 'sled', points: [[40, 1034], [46, 1070], [36, 1108], [48, 1150], [42, 1186]] },
  { look: 'groove', by: 'sled', points: [[64, 1036], [72, 1072], [62, 1112], [72, 1150], [68, 1188]] },
  { look: 'prints', who: 'child', points: [[78, 1186], [96, 1158], [88, 1122], [96, 1080], [84, 1044], [66, 1028]] },
];

/** Two teams built walls of snow in the field of the north, and threw until dinner. One mitten stayed there. */
const snowballs: Detail[] = [
  { look: 'picture', of: 'snowFortEast', x: 850, y: 56 },
  { look: 'picture', of: 'snowFortWest', x: 1050, y: 40 },
  { look: 'litter', of: 'pocks', points: [[880, 54], [1026, 44]], spread: 34, count: 40 },
  { look: 'prints', who: 'child', points: [[840, 60], [832, 40], [846, 32], [862, 48], [852, 72], [838, 74]] },
  { look: 'prints', who: 'child', points: [[1062, 44], [1070, 24], [1056, 18], [1040, 34], [1050, 58], [1064, 56]] },
  { look: 'prints', who: 'child', points: [[700, 128], [728, 92], [770, 70], [816, 64], [836, 62]] },
  { look: 'prints', who: 'child', points: [[1108, 136], [1112, 100], [1094, 66], [1070, 50]] },
  { look: 'picture', of: 'mitten', x: 966, y: 28 },
];

/** A dog got out through a gate, went round the block, and buried its bone behind the last home. */
const dog: Detail[] = [
  { look: 'prints', who: 'dog', points: [[126, 790], [130, 820], [108, 842], [70, 834], [44, 860], [56, 900], [90, 906], [112, 890]] },
  { look: 'picture', of: 'sandCircle', x: 118, y: 890 },
  { look: 'picture', of: 'bone', x: 106, y: 898 },
  { look: 'prints', who: 'boot', points: [[134, 790], [142, 824], [132, 858], [126, 880]] },
];

/** The hill behind the homes of the north-west: down on the sled, and up on foot. */
const hill: Detail[] = [
  { look: 'groove', by: 'sled', points: [[52, 20], [66, 50], [58, 82], [70, 116]] },
  { look: 'groove', by: 'sled', points: [[86, 14], [100, 46], [92, 78], [104, 112]] },
  { look: 'prints', who: 'child', points: [[108, 112], [130, 86], [128, 50], [112, 18]] },
  { look: 'picture', of: 'angel', x: 164, y: 52 },
  { look: 'prints', who: 'child', points: [[134, 60], [148, 66], [160, 72]] },
  { look: 'prints', who: 'rabbit', points: [[300, 36], [346, 24], [392, 40], [440, 26], [490, 44], [534, 30]] },
  { look: 'prints', who: 'fox', points: [[260, 50], [306, 58], [356, 46], [404, 58], [456, 48], [500, 62]] },
];

/** Summer still shows in the park: the lines of the ball game. In winter people walk their dogs over it. */
const park: Detail[] = [
  { look: 'picture', of: 'diamond', x: 940, y: 1032 },
  { look: 'litter', of: 'leaves', points: [[800, 916], [748, 952]], spread: 24, count: 46 },
  { look: 'litter', of: 'leaves', points: [[1062, 888], [1104, 928], [1146, 976]], spread: 22, count: 60 },
  { look: 'litter', of: 'leaves', points: [[812, 1044], [790, 1106], [872, 1114]], spread: 20, count: 50 },
  { look: 'litter', of: 'leaves', points: [[1066, 1050], [1138, 1046], [1070, 1126]], spread: 22, count: 56 },
  { look: 'prints', who: 'child', points: [[940, 930], [936, 946], [940, 966]] },
];

/** What cars leave: oil in the spaces and at the pumps, arrows in the lanes, patches, and one bad stop at the lights. */
const cars: Detail[] = [
  { look: 'groove', by: 'skid', points: [[656, 612], [630, 598], [606, 584]] },
  ...([[720, 476], [860, 476], [1000, 476], [1140, 476]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'lotArrow', x, y })),
  ...([[700, 532], [840, 532], [980, 532], [1120, 532]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'lotArrow', x, y })),
  ...([[720, 448], [840, 505], [940, 560], [1098, 506], [354, 690], [404, 690], [330, 640], [432, 640]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'oil', x, y })),
  ...([[150, 262], [430, 206], [900, 306], [586, 100], [546, 800], [590, 1130], [170, 520], [820, 676], [1040, 690]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'manhole', x, y })),
  ...([[700, 296], [530, 720], [330, 494], [960, 706], [460, 902]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'tarPatch', x, y })),
  // Somebody turned round in the snow beside the lot.
  { look: 'groove', by: 'tire', points: [[800, 592], [830, 612], [872, 618], [910, 610], [936, 594]] },
];

export const suburbStory: Detail[] = [...hill, ...deadEnd, ...snowballs, ...dog, ...park, ...cars];
