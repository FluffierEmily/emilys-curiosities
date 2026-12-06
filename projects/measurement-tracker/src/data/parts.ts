/** Every body part the figure can measure. "L" and "R" are the person's own left and right. */
export const PART_IDS = [
  'neck',
  'shoulders',
  'chest',
  'waist',
  'hips',
  'upperArmL',
  'upperArmR',
  'forearmL',
  'forearmR',
  'thighL',
  'thighR',
  'calfL',
  'calfR',
] as const;

export type PartId = (typeof PART_IDS)[number];

export interface Part {
  id: PartId;
  name: string;
  /** Where to put the tape, shown when taking a measurement. */
  hint: string;
}

export const PARTS: Record<PartId, Part> = {
  neck: { id: 'neck', name: 'Neck', hint: 'Just below the larynx, tape level all the way around.' },
  shoulders: { id: 'shoulders', name: 'Shoulders', hint: 'Around the widest point of the shoulders, arms relaxed.' },
  chest: { id: 'chest', name: 'Chest', hint: 'Across the fullest part of the chest, under the armpits.' },
  waist: {
    id: 'waist',
    name: 'Waist',
    hint: 'At the narrowest point, usually just above the belly button. Breathe out.',
  },
  hips: { id: 'hips', name: 'Hips', hint: 'Around the widest part of the hips and glutes, feet together.' },
  upperArmL: { id: 'upperArmL', name: 'Left upper arm', hint: 'Midway between shoulder and elbow, arm relaxed.' },
  upperArmR: { id: 'upperArmR', name: 'Right upper arm', hint: 'Midway between shoulder and elbow, arm relaxed.' },
  forearmL: { id: 'forearmL', name: 'Left forearm', hint: 'Around the widest part, just below the elbow.' },
  forearmR: { id: 'forearmR', name: 'Right forearm', hint: 'Around the widest part, just below the elbow.' },
  thighL: { id: 'thighL', name: 'Left thigh', hint: 'Around the fullest part, just below the glutes. Stand tall.' },
  thighR: { id: 'thighR', name: 'Right thigh', hint: 'Around the fullest part, just below the glutes. Stand tall.' },
  calfL: { id: 'calfL', name: 'Left calf', hint: 'Around the widest part of the calf, weight on both feet.' },
  calfR: { id: 'calfR', name: 'Right calf', hint: 'Around the widest part of the calf, weight on both feet.' },
};

export function isPartId(value: unknown): value is PartId {
  return typeof value === 'string' && (PART_IDS as readonly string[]).includes(value);
}
