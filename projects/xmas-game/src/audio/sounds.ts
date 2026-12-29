// One entry for each sound of the game. The numbers come from "The sounds" and "Numbers of the
// sound" in process/plans/M5-i1.md. Only TypeScript that Node can erase: the script
// process/tools/render-sound.mjs loads this file.
import type { SoundSpec } from './synth.ts';

export type SoundId =
  | 'throw'
  | 'pop'
  | 'hurt'
  | 'dash'
  | 'curlCharge'
  | 'curlRelease'
  | 'curlBlast'
  | 'chest'
  | 'itemCommon'
  | 'itemRare'
  | 'itemLegendary'
  | 'treat'
  | 'revive'
  | 'portal'
  | 'warp'
  | 'fanfare'
  | 'over'
  | 'snap'
  | 'creak'
  | 'splash'
  | 'plop'
  | 'hail'
  | 'ring'
  | 'horn'
  | 'bell'
  | 'boom'
  | 'enemyPower'
  | 'leapReady'
  | 'leap'
  | 'stab'
  | 'huntSnake'
  | 'huntCat'
  | 'huntKrampus'
  | 'wrap'
  | 'purr'
  | 'chain'
  | 'slam'
  | 'cannon'
  | 'steal'
  | 'zap'
  | 'shrine'
  | 'key'
  | 'locked'
  | 'bossWarn'
  | 'roar'
  | 'blink'
  | 'strike'
  | 'stagger'
  | 'bossDown'
  | 'click';

export interface SoundDef {
  spec: SoundSpec;
  /** Of full, before the volume of the whole game. */
  volume: number;
  /** Seconds in real time before the same sound plays again. 0 for no limit. */
  gap: number;
  /** Random change of pitch, up or down, as a fraction. */
  spread: number;
  /** Plays even when 8 sounds already play. */
  keep: boolean;
}

/** Volume of the whole game. */
export const MASTER_VOLUME = 0.5;
/** Sounds at the same time. A ninth is dropped, unless it is kept. */
export const MAX_VOICES = 8;
export const SAMPLE_RATE = 22050;

function def(spec: SoundSpec, more: Partial<Omit<SoundDef, 'spec'>> = {}): SoundDef {
  return { spec, volume: 1, gap: 0, spread: 0, keep: false, ...more };
}

const WARN = { volume: 0.8, keep: true };

export const SOUNDS: Record<SoundId, SoundDef> = {
  throw: def(
    { wave: 'noise', start: 6000, end: 3000, attack: 0.004, hold: 0.01, decay: 0.05 },
    { volume: 0.15, gap: 0.12, spread: 0.06 },
  ),
  pop: def(
    { wave: 'square', start: 900, end: 350, attack: 0.002, hold: 0.015, decay: 0.07, duty: 0.25 },
    { volume: 0.3, gap: 0.06, spread: 0.06 },
  ),
  hurt: def(
    { wave: 'saw', start: 170, end: 100, attack: 0.005, hold: 0.12, decay: 0.15 },
    { gap: 0.35, keep: true },
  ),
  dash: def({ wave: 'noise', start: 1500, end: 12000, attack: 0.01, hold: 0.05, decay: 0.1 }),
  curlCharge: def({ wave: 'triangle', start: 180, end: 900, attack: 0.05, hold: 0.4, decay: 0.05 }),
  curlRelease: def({ wave: 'triangle', start: 500, end: 120, attack: 0.005, hold: 0.04, decay: 0.15 }),
  curlBlast: def({ wave: 'noise', start: 900, end: 120, attack: 0.003, hold: 0.08, decay: 0.35 }),
  chest: def({
    wave: 'triangle',
    start: 0,
    end: 0,
    steps: [1319, 1760],
    attack: 0.003,
    hold: 0.03,
    decay: 0.17,
  }, { volume: 0.5 }),
  itemCommon: def(
    { wave: 'square', start: 0, end: 0, steps: [523, 784], attack: 0.003, hold: 0.05, decay: 0.05, duty: 0.25 },
    { volume: 0.6, keep: true },
  ),
  itemRare: def(
    { wave: 'square', start: 0, end: 0, steps: [523, 659, 988], attack: 0.003, hold: 0.06, decay: 0.06, duty: 0.25 },
    { volume: 0.6, keep: true },
  ),
  itemLegendary: def(
    {
      wave: 'square',
      start: 0,
      end: 0,
      steps: [523, 659, 784, 1047, 1568],
      attack: 0.003,
      hold: 0.08,
      decay: 0.1,
      duty: 0.25,
    },
    { volume: 0.6, keep: true },
  ),
  treat: def({ wave: 'square', start: 700, end: 1400, attack: 0.002, hold: 0.04, decay: 0.08, duty: 0.25 }, { volume: 0.4, gap: 0.08 }),
  revive: def(
    {
      wave: 'triangle',
      start: 0,
      end: 0,
      steps: [262, 330, 392, 523, 659, 784],
      attack: 0.005,
      hold: 0.09,
      decay: 0.08,
    },
    { keep: true },
  ),
  portal: def({
    wave: 'triangle',
    start: 0,
    end: 0,
    steps: [1568, 2093, 1760, 2349, 1976, 2637],
    attack: 0.003,
    hold: 0.02,
    decay: 0.05,
  }, { volume: 0.6 }),
  warp: def({ wave: 'saw', start: 800, end: 200, attack: 0.01, hold: 0.1, decay: 0.1 }, { volume: 0.6 }),
  // A new phrase in C major: three short rising notes, a turn, then up to a long top note.
  fanfare: def({
    wave: 'square',
    start: 0,
    end: 0,
    steps: [392, 523, 659, 587, 784, 1047],
    attack: 0.005,
    hold: 0.09,
    decay: 0.1,
    duty: 0.25,
  }, { volume: 0.7 }),
  over: def(
    { wave: 'triangle', start: 0, end: 0, steps: [523, 440, 349, 262], attack: 0.01, hold: 0.15, decay: 0.12 },
    { keep: true },
  ),
  snap: def(
    { wave: 'noise', start: 9000, end: 5000, attack: 0.001, hold: 0.004, decay: 0.025 },
    { volume: 0.6, gap: 0.08, spread: 0.06 },
  ),
  enemyPower: def({ wave: 'saw', start: 150, end: 420, attack: 0.05, hold: 0.2, decay: 0.25 }, WARN),
  creak: def({ wave: 'saw', start: 260, end: 90, attack: 0.05, hold: 0.25, decay: 0.15 }, WARN),
  splash: def({ wave: 'noise', start: 7000, end: 800, attack: 0.005, hold: 0.05, decay: 0.3 }),
  plop: def(
    { wave: 'triangle', start: 600, end: 200, attack: 0.002, hold: 0.01, decay: 0.07 },
    { volume: 0.6, gap: 0.1 },
  ),
  hail: def({
    wave: 'noise',
    start: 8000,
    end: 6000,
    attack: 0.002,
    hold: 0.005,
    decay: 0.03,
    repeat: 7,
    gap: 0.03,
  }, { ...WARN, volume: 1 }),
  ring: def({
    wave: 'square',
    start: 0,
    end: 0,
    steps: [1500, 1100, 1500, 1100, 1500, 1100],
    attack: 0.002,
    hold: 0.05,
    decay: 0.02,
    duty: 0.25,
  }, { volume: 0.5 }),
  horn: def(
    { wave: 'square', start: 330, end: 330, attack: 0.01, hold: 0.3, decay: 0.08, second: 1.26 },
    WARN,
  ),
  bell: def({
    wave: 'triangle',
    start: 0,
    end: 0,
    steps: [1760, 1760],
    attack: 0.002,
    hold: 0.02,
    decay: 0.2,
  }, { ...WARN, volume: 1 }),
  boom: def({ wave: 'noise', start: 500, end: 60, attack: 0.005, hold: 0.15, decay: 0.32 }),
  leapReady: def({ wave: 'saw', start: 260, end: 700, attack: 0.05, hold: 0.4, decay: 0.05 }, WARN),
  leap: def({ wave: 'noise', start: 8000, end: 1500, attack: 0.003, hold: 0.04, decay: 0.07 }),
  // The hiss of a blade: higher and shorter than a leap.
  stab: def({ wave: 'noise', start: 12000, end: 5000, attack: 0.002, hold: 0.015, decay: 0.05 }, { volume: 0.6, gap: 0.1, spread: 0.06 }),
  // The hunters: bells for the snake and the light ones, a yowl for the cat and the middle ones, and
  // heavy steps for Krampus and the heavy ones.
  huntSnake: def(
    { wave: 'square', start: 0, end: 0, steps: [2093, 1568, 2349, 1760], attack: 0.002, hold: 0.04, decay: 0.05, duty: 0.25 },
    { ...WARN, volume: 0.6 },
  ),
  huntCat: def({ wave: 'saw', start: 620, end: 210, attack: 0.08, hold: 0.22, decay: 0.18 }, WARN),
  huntKrampus: def(
    { wave: 'saw', start: 0, end: 0, steps: [98, 73, 98], attack: 0.005, hold: 0.07, decay: 0.08 },
    { ...WARN, volume: 1 },
  ),
  wrap: def({ wave: 'square', start: 1200, end: 300, attack: 0.003, hold: 0.06, decay: 0.12, duty: 0.25 }, { volume: 0.5 }),
  purr: def({ wave: 'triangle', start: 95, end: 85, attack: 0.01, hold: 0.02, decay: 0.03, repeat: 7, gap: 0.01 }),
  chain: def({ wave: 'noise', start: 5000, end: 9000, attack: 0.002, hold: 0.012, decay: 0.03, repeat: 5, gap: 0.015 }, { volume: 0.7 }),
  slam: def({ wave: 'noise', start: 1400, end: 120, attack: 0.002, hold: 0.04, decay: 0.12 }, { volume: 0.8, gap: 0.05 }),
  cannon: def({ wave: 'noise', start: 700, end: 90, attack: 0.002, hold: 0.05, decay: 0.16 }, { volume: 0.7, gap: 0.1 }),
  steal: def({ wave: 'square', start: 900, end: 1900, attack: 0.003, hold: 0.04, decay: 0.08, duty: 0.25, repeat: 2, gap: 0.03 }, { volume: 0.5 }),
  zap: def({ wave: 'saw', start: 1600, end: 200, attack: 0.002, hold: 0.03, decay: 0.05, repeat: 3, gap: 0.01 }, { volume: 0.6 }),
  shrine: def({ wave: 'triangle', start: 220, end: 880, attack: 0.02, hold: 0.15, decay: 0.3, repeat: 2, gap: 0.05 }),
  key: def({ wave: 'square', start: 1050, end: 2100, attack: 0.002, hold: 0.05, decay: 0.12, duty: 0.25, repeat: 3, gap: 0.04 }, { volume: 0.5, keep: true }),
  locked: def({ wave: 'square', start: 240, end: 180, attack: 0.002, hold: 0.04, decay: 0.06, duty: 0.5, repeat: 2, gap: 0.05 }, { volume: 0.4, gap: 1 }),
  // The boss: a long low siren, its roar, and its fall.
  bossWarn: def({ wave: 'saw', start: 70, end: 190, attack: 0.08, hold: 0.25, decay: 0.2, repeat: 2, gap: 0.08 }, WARN),
  roar: def({ wave: 'saw', start: 210, end: 55, attack: 0.04, hold: 0.35, decay: 0.4 }, WARN),
  blink: def({ wave: 'triangle', start: 1500, end: 260, attack: 0.003, hold: 0.05, decay: 0.12 }, { volume: 0.5, gap: 0.1 }),
  strike: def({ wave: 'noise', start: 3200, end: 700, attack: 0.002, hold: 0.02, decay: 0.07 }, { volume: 0.4, gap: 0.08, spread: 0.06 }),
  stagger: def({ wave: 'square', start: 1400, end: 160, attack: 0.003, hold: 0.12, decay: 0.35, duty: 0.25 }, { volume: 0.7, keep: true }),
  bossDown: def({ wave: 'noise', start: 1800, end: 40, attack: 0.004, hold: 0.4, decay: 0.7 }, { keep: true }),
  click: def({ wave: 'square', start: 1800, end: 1800, attack: 0.001, hold: 0.005, decay: 0.012 }, { volume: 0.4 }),
};

export const SOUND_IDS = Object.keys(SOUNDS) as SoundId[];

/** Longest allowed length in seconds: 1.2 for the long sounds, 0.5 for the rest. */
export const LONG_SOUNDS: readonly SoundId[] = ['itemLegendary', 'revive', 'fanfare', 'over', 'shrine', 'key', 'bossWarn', 'roar', 'bossDown'];
