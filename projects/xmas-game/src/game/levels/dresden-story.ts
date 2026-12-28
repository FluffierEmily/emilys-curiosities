import type { Detail, Garland } from './level.ts';

// ---------------------------------------------------------------------------
// An evening of the Christmas market in Dresden, told by the traces and the lights. Only the
// picture: nothing here blocks her.
// ---------------------------------------------------------------------------

type Pt = [number, number];

/** Candles in paper bags at both sides of a way, `step` units apart. */
function candles(points: Pt[], side: number, step: number): Detail[] {
  const out: Detail[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [[ax, ay], [bx, by]] = [points[i]!, points[i + 1]!];
    const length = Math.hypot(bx - ax, by - ay);
    for (let d = step / 2; d < length; d += step) {
      for (const s of [-side, side]) {
        out.push({ look: 'picture', of: 'candle', x: Math.round(ax + ((bx - ax) * d - (by - ay) * s) / length), y: Math.round(ay + ((by - ay) * d + (bx - ax) * s) / length) });
      }
    }
  }
  return out;
}

/** Candles lead through the crown gate and down the Zwinger to the place where the portal opens. */
const candleWay: Detail[] = [
  ...candles([[270, 436], [270, 612]], 13, 24),
  ...candles([[270, 648], [270, 744]], 13, 24),
];
/** Singers stood in a half circle before the Kreuzkirche, each with a candle. */
const singers: Detail[] = Array.from({ length: 9 }, (_, k): Detail => {
  const a = (Math.PI * (k + 0.5)) / 9;
  return { look: 'picture', of: 'candle', x: Math.round(962 + 34 * Math.cos(a)), y: Math.round(860 + 26 * Math.sin(a)) };
});

const stars: Detail[] = [
  { look: 'picture', of: 'mosaicStar', x: 940, y: 356 },
  { look: 'picture', of: 'mosaicStar', x: 270, y: 306 },
];

/** Carts bring straw and fir branches from the tram street into the lanes of the market. */
const market: Detail[] = [
  { look: 'groove', by: 'cart', points: [[572, 636], [600, 634], [660, 632], [730, 636], [784, 632]] },
  { look: 'litter', of: 'straw', points: [[600, 634], [700, 634], [940, 634]], spread: 16, count: 130 },
  { look: 'litter', of: 'straw', points: [[650, 530], [950, 530]], spread: 12, count: 90 },
  { look: 'litter', of: 'straw', points: [[650, 696], [900, 696]], spread: 10, count: 70 },
  { look: 'litter', of: 'sprigs', points: [[650, 516], [950, 516]], spread: 6, count: 26 },
  { look: 'litter', of: 'sprigs', points: [[650, 750], [866, 750]], spread: 8, count: 24 },
  { look: 'litter', of: 'sprigs', points: [[800, 632]], spread: 26, count: 22 },
  // People dance in the open place below the stalls.
  { look: 'litter', of: 'confetti', points: [[740, 800], [860, 790]], spread: 44, count: 110 },
];

/** Under the streets: covers along the rails, and grates at the curbs. */
const streets: Detail[] = [
  ...([[524, 220], [560, 470], [520, 760], [562, 1060], [160, 922], [420, 944], [700, 960], [1000, 946]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'manhole', x, y })),
  ...([[516, 330], [566, 560], [512, 640], [250, 938], [880, 966], [1016, 640], [1016, 500], [700, 424], [960, 424]] as const).map(([x, y]): Detail => ({ look: 'picture', of: 'grate', x, y })),
];

/** Families come over the bridges from the far bank. Their children stay in the snow there. */
const bank: Detail[] = [
  { look: 'prints', who: 'boot', points: [[14, 1160], [70, 1168], [130, 1160], [196, 1172], [250, 1180], [270, 1198]] },
  { look: 'prints', who: 'child', points: [[14, 1170], [66, 1180], [128, 1172], [190, 1184], [244, 1190], [276, 1198]] },
  { look: 'groove', by: 'sled', points: [[470, 1130], [420, 1160], [360, 1158], [310, 1176], [284, 1198]] },
  { look: 'prints', who: 'boot', points: [[474, 1144], [424, 1174], [362, 1172], [322, 1188], [292, 1198]] },
  { look: 'picture', of: 'smallAngel', x: 176, y: 1142 },
  { look: 'picture', of: 'angel', x: 206, y: 1144 },
  { look: 'picture', of: 'snowFortEast', x: 700, y: 1158 },
  { look: 'picture', of: 'snowFortWest', x: 868, y: 1160 },
  { look: 'litter', of: 'pocks', points: [[726, 1158], [846, 1160]], spread: 22, count: 26 },
  { look: 'prints', who: 'child', points: [[690, 1160], [684, 1140], [700, 1134], [712, 1150], [702, 1176]] },
  { look: 'prints', who: 'child', points: [[878, 1162], [890, 1140], [874, 1134], [858, 1148], [868, 1178]] },
  { look: 'prints', who: 'boot', points: [[1190, 1162], [1130, 1170], [1070, 1160], [1010, 1174], [960, 1180], [942, 1198]] },
  { look: 'prints', who: 'dog', points: [[1190, 1150], [1150, 1156], [1120, 1182], [1080, 1172], [1050, 1148], [1016, 1160], [980, 1192], [950, 1196]] },
  { look: 'groove', by: 'roll', points: [[616, 1186], [634, 1168], [622, 1150], [604, 1156]] },
];

export const dresdenStory: Detail[] = [...stars, ...market, ...streets, ...bank, ...candleWay, ...singers];

/** Strings of bulbs from the pyramid to the stalls round it, and over each cross lane of the market. */
export const garlands: Garland[] = [
  ...([[698, 566], [866, 566], [734, 566], [902, 566], [698, 666], [866, 666], [734, 666], [902, 666]] as const).map(
    ([x, y]): Garland => ({ from: [800, 617, 52], to: [x, y, 27] }),
  ),
  ...[500, 732].flatMap((y) => [[698, 734], [782, 818], ...(y === 500 ? [[866, 902]] : [])].map(([a, b]): Garland => ({ from: [a!, y, 27], to: [b!, y, 27] }))),
];
