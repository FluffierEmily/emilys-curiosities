import type { Detail } from './level.ts';

// ---------------------------------------------------------------------------
// What happened in the winter forest before she came, told by the traces on the ground. Only the
// picture: nothing here blocks her. Each story begins or ends at a thing that the level has.
// ---------------------------------------------------------------------------

/** Two of them came down the path together, lay down in the clearing, and walked a heart into the snow. */
const angels: Detail[] = [
  { look: 'prints', who: 'boot', points: [[606, 532], [602, 552], [584, 566], [566, 584], [548, 616], [542, 646], [546, 668]] },
  { look: 'prints', who: 'boot', points: [[614, 532], [611, 554], [594, 574], [577, 594], [563, 622], [566, 648], [574, 668]] },
  { look: 'picture', of: 'angel', x: 545, y: 684 },
  { look: 'picture', of: 'smallAngel', x: 576, y: 685 },
  { look: 'prints', who: 'boot', points: [[590, 690], [612, 690], [630, 674], [642, 652], [648, 628]] },
  { look: 'prints', who: 'boot', points: [[590, 700], [616, 702], [638, 684], [652, 660], [657, 632]] },
  { look: 'picture', of: 'heart', x: 652, y: 592 },
  { look: 'prints', who: 'boot', points: [[668, 612], [688, 616], [712, 612]] },
  { look: 'prints', who: 'boot', points: [[666, 621], [688, 626], [712, 622]] },
];

/** The family of the cabin fetched its Christmas tree from the south grove, and pulled it home on the sled. */
const christmasTree: Detail[] = [
  { look: 'prints', who: 'boot', points: [[521, 156], [528, 172], [552, 184], [582, 186]] },
  { look: 'prints', who: 'child', points: [[526, 156], [538, 168], [560, 176], [584, 178]] },
  { look: 'groove', by: 'sled', points: [[600, 1046], [570, 1040], [548, 1046], [530, 1062]] },
  { look: 'prints', who: 'boot', points: [[604, 1032], [572, 1026], [542, 1032], [524, 1048]] },
  { look: 'prints', who: 'child', points: [[604, 1060], [576, 1056], [552, 1064], [536, 1078]] },
  { look: 'picture', of: 'stump', x: 518, y: 1066 },
  { look: 'litter', of: 'needles', points: [[518, 1066]], spread: 20, count: 30 },
  { look: 'litter', of: 'needles', points: [[526, 1062], [548, 1046], [570, 1040], [600, 1046]], spread: 6, count: 34 },
];

/** Friends made a fire in the ring of boulders, and carried wood from the fallen log. */
const campfire: Detail[] = [
  { look: 'prints', who: 'boot', points: [[268, 672], [258, 716], [262, 768], [240, 806], [240, 838], [256, 862], [258, 896]] },
  { look: 'prints', who: 'boot', points: [[280, 674], [274, 720], [280, 770], [281, 822], [267, 862], [272, 892]] },
  { look: 'picture', of: 'campfire', x: 258, y: 922 },
  // They walked round the fire to keep warm.
  { look: 'prints', who: 'boot', points: [[284, 898], [290, 922], [278, 944], [256, 950], [234, 940], [226, 918], [238, 898], [262, 892]] },
  { look: 'groove', by: 'drag', points: [[347, 1004], [330, 992], [306, 968], [284, 944]] },
  { look: 'prints', who: 'boot', points: [[294, 940], [318, 962], [342, 980], [364, 992]] },
];

/** Children rolled three balls for a snowman. The snowman is gone: it left on its own, and they ran. */
const snowman: Detail[] = [
  { look: 'groove', by: 'roll', points: [[62, 1050], [84, 1034], [108, 1040], [114, 1062], [106, 1086]] },
  { look: 'groove', by: 'roll', points: [[206, 1058], [184, 1046], [160, 1056], [136, 1076], [116, 1094]] },
  { look: 'groove', by: 'roll', points: [[82, 1150], [98, 1152], [108, 1140], [106, 1120]] },
  { look: 'picture', of: 'packedSnow', x: 104, y: 1104 },
  { look: 'prints', who: 'child', points: [[84, 1092], [82, 1112], [98, 1126], [120, 1120], [126, 1104], [116, 1088], [94, 1084]] },
  { look: 'picture', of: 'carrot', x: 126, y: 1116 },
  { look: 'picture', of: 'coal', x: 118, y: 1125 },
  { look: 'groove', by: 'drag', points: [[116, 1108], [130, 1122], [160, 1120], [188, 1106], [220, 1094], [252, 1096], [300, 1086], [340, 1066]] },
  { look: 'prints', who: 'child', points: [[84, 1098], [66, 1104], [36, 1096], [2, 1078]] },
  { look: 'prints', who: 'child', points: [[86, 1108], [62, 1118], [34, 1110], [2, 1104]] },
];

/** A fox came up behind a rabbit. It jumped, and the rabbit reached the thicket. */
const chase: Detail[] = [
  { look: 'litter', of: 'berries', points: [[1033, 688]], spread: 13, count: 16 },
  { look: 'prints', who: 'rabbit', points: [[1178, 660], [1130, 672], [1088, 660], [1046, 676], [1010, 706], [968, 700], [938, 716], [920, 746], [926, 776]] },
  { look: 'prints', who: 'fox', points: [[1184, 636], [1146, 646], [1110, 640], [1078, 654], [1054, 672]] },
  { look: 'groove', by: 'drag', points: [[1016, 694], [1004, 698], [994, 700]] },
  { look: 'prints', who: 'fox', points: [[990, 702], [964, 690], [940, 702], [930, 722], [946, 738], [976, 734], [1012, 742], [1050, 738]] },
];

/** The deer come down to the river to drink, and sleep in the lee of the groves. */
const deer: Detail[] = [
  { look: 'prints', who: 'deer', points: [[170, 520], [140, 548], [92, 520], [74, 460], [80, 400], [86, 356], [82, 318]] },
  { look: 'prints', who: 'deer', points: [[82, 318], [56, 312], [36, 336], [30, 390], [46, 440], [60, 500], [90, 548], [132, 562]] },
  { look: 'picture', of: 'bed', x: 72, y: 556 },
  { look: 'picture', of: 'bed', x: 98, y: 566 },
  { look: 'prints', who: 'deer', points: [[1140, 212], [1116, 232], [1106, 270], [1100, 312], [1096, 336]] },
  { look: 'prints', who: 'deer', points: [[1096, 336], [1088, 300], [1092, 250], [1080, 212], [1096, 184], [1130, 188]] },
  { look: 'picture', of: 'bed', x: 1152, y: 206 },
  { look: 'litter', of: 'reeds', points: [[20, 318], [60, 312], [100, 278]], spread: 9, count: 16 },
  { look: 'litter', of: 'reeds', points: [[400, 330], [440, 290], [470, 270]], spread: 8, count: 16 },
  { look: 'litter', of: 'reeds', points: [[680, 356], [720, 382], [760, 356]], spread: 8, count: 16 },
  { look: 'litter', of: 'reeds', points: [[1040, 350], [1064, 328], [1100, 380]], spread: 8, count: 16 },
];

/** From the lookout rocks somebody went home to the cabin on skis. */
const skis: Detail[] = [
  { look: 'prints', who: 'boot', points: [[160, 100], [146, 92], [136, 80]] },
  { look: 'groove', by: 'ski', points: [[196, 84], [230, 50], [270, 28], [320, 14], [372, 16], [414, 50], [440, 104], [448, 146], [470, 164], [500, 160]] },
];

/** A mouse went from the grove to the path, and an owl saw it. */
const owl: Detail[] = [
  { look: 'prints', who: 'bird', points: [[730, 1046], [738, 1030], [748, 1014], [736, 998]] },
  { look: 'litter', of: 'berries', points: [[727, 1044]], spread: 9, count: 8 },
  { look: 'prints', who: 'fox', points: [[676, 868], [694, 880], [706, 872], [722, 884], [736, 880]] },
  { look: 'picture', of: 'wingPrint', x: 742, y: 884 },
];

/** Behind the eastern grove the children of the cabin have their sled run. */
const sledRun: Detail[] = [
  { look: 'groove', by: 'sled', points: [[884, 66], [894, 104], [886, 148], [898, 196], [890, 236]] },
  { look: 'groove', by: 'sled', points: [[902, 70], [916, 112], [908, 156], [920, 200], [916, 240]] },
  { look: 'prints', who: 'child', points: [[904, 242], [934, 224], [932, 180], [940, 130], [926, 88], [906, 60]] },
];

export const forestStory: Detail[] = [...deer, ...christmasTree, ...campfire, ...snowman, ...chase, ...skis, ...owl, ...sledRun, ...angels];
