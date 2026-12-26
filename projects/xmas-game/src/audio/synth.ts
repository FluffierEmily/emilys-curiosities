// A small synth in the style of the old sound chips. A sound is a spec: a few numbers.
// `renderSound` turns a spec into samples. Pure: no import from the browser, and only
// TypeScript that Node can erase, because the script process/tools/render-sound.mjs loads it.

export type Wave = 'square' | 'triangle' | 'saw' | 'noise';

export interface SoundSpec {
  wave: Wave;
  /** Pitch in Hz at the start of a note. For noise: how fast the noise changes. */
  start: number;
  /** Pitch in Hz at the end of a note. The pitch glides on a curve between the two. */
  end: number;
  /** Seconds to rise to full level, hold it, and fall to silence. These are one note. */
  attack: number;
  hold: number;
  decay: number;
  /** A melody: one note for each pitch, one after the other. Replaces `start` and `end`. */
  steps?: number[];
  /** A second tone at once, at this multiple of the pitch (a car horn). */
  second?: number;
  /** The whole sound repeats this many times, with `gap` seconds of silence between. */
  repeat?: number;
  gap?: number;
  /** Width of the square wave, 0 to 1. Default 0.5. */
  duty?: number;
}

/** Seconds of one note: attack, hold, and decay. */
export function noteLength(spec: SoundSpec): number {
  return spec.attack + spec.hold + spec.decay;
}

/** Seconds of the whole sound. */
export function soundLength(spec: SoundSpec): number {
  const once = noteLength(spec) * (spec.steps?.length ?? 1);
  const times = spec.repeat ?? 1;
  return once * times + (spec.gap ?? 0) * (times - 1);
}

function envelope(t: number, spec: SoundSpec): number {
  if (t < spec.attack) return spec.attack > 0 ? t / spec.attack : 1;
  if (t < spec.attack + spec.hold) return 1;
  const left = 1 - (t - spec.attack - spec.hold) / spec.decay;
  return left > 0 ? left * left : 0;
}

function tone(wave: Exclude<Wave, 'noise'>, phase: number, duty: number): number {
  const p = phase - Math.floor(phase);
  if (wave === 'square') return p < duty ? 1 : -1;
  if (wave === 'saw') return 2 * p - 1;
  return 4 * Math.abs(p - 0.5) - 1;
}

export function renderSound(spec: SoundSpec, sampleRate: number): Float32Array {
  const total = Math.max(1, Math.round(soundLength(spec) * sampleRate));
  const out = new Float32Array(total);
  const note = noteLength(spec);
  const notes = spec.steps?.length ?? 1;
  const once = note * notes;
  const period = once + (spec.gap ?? 0);
  const duty = spec.duty ?? 0.5;
  const level = spec.second ? 0.5 : 1;
  // A fixed seed: the same spec gives the same samples every time.
  let seed = 12345;
  let held = 0;
  let phase = 0;
  let phase2 = 0;
  let noisePhase = 0;
  for (let i = 0; i < total; i++) {
    const time = i / sampleRate;
    const local = time % period;
    if (local >= once) continue;
    const index = Math.min(notes - 1, Math.floor(local / note));
    const t = local - index * note;
    const progress = note > 0 ? t / note : 0;
    let from = spec.start;
    let to = spec.end;
    if (spec.steps) from = to = spec.steps[index];
    const pitch = from * Math.pow(to / from, progress);
    const amp = envelope(t, spec);
    let value: number;
    if (spec.wave === 'noise') {
      noisePhase += pitch / sampleRate;
      if (noisePhase >= 1) {
        noisePhase -= Math.floor(noisePhase);
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        held = (seed / 4294967296) * 2 - 1;
      }
      value = held;
    } else {
      phase += pitch / sampleRate;
      value = tone(spec.wave, phase, duty);
      if (spec.second) {
        phase2 += (pitch * spec.second) / sampleRate;
        value += tone(spec.wave, phase2, duty);
      }
    }
    out[i] = value * amp * level;
  }
  return out;
}
