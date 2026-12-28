import type { HunterKind } from './game/types';

/** The name of each hunter and what beats it, for its banner and its card. */
export const HUNTER_TIPS: Record<HunterKind, { name: string; tip: string }> = {
  tinselSnake: { name: 'Tinsel Snake', tip: 'Dash free' },
  yuleCat: { name: 'Yule Cat', tip: 'Curl up' },
  krampus: { name: 'Krampus', tip: 'Take cover' },
  rollingWreath: { name: 'Rolling Wreath', tip: 'Step aside' },
  nutcracker: { name: 'Nutcracker', tip: 'Outlast it' },
  oldFir: { name: 'The Old Fir', tip: 'Face it' },
  icePike: { name: 'Ice Pike', tip: 'Turn away' },
  fluShot: { name: 'Flu Shot', tip: 'Dodge 3 jabs' },
  iceResurfacer: { name: 'Ice Machine', tip: 'Hit its back' },
  finalNotice: { name: 'Final Notice', tip: 'Keep hitting' },
  rubberStamp: { name: 'Claim Denied', tip: 'Leave the ring' },
  moravianStar: { name: 'Moravian Star', tip: 'Find the gap' },
  gullThief: { name: 'Gull Thief', tip: 'Win your dash' },
  captainKidd: { name: 'Captain Kidd', tip: 'Zigzag' },
  lightKeeper: { name: 'Light Keeper', tip: 'Circle him' },
  jumperCables: { name: 'Jumper Cables', tip: 'Dash away' },
  mechanic: { name: 'The Mechanic', tip: 'Dodge twice' },
  lemon: { name: 'The Lemon', tip: 'Step aside' },
};
