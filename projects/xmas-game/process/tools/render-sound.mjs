// Prints one row for each sound of src/audio/sounds.ts and writes each as a 16-bit mono WAV.
//
// Run from projects/xmas-game:
//   node process/tools/render-sound.mjs <output folder>
//
// Row: id, seconds, peak, loudness (RMS), start pitch, end pitch in Hz. The pitch is read
// from the samples (zero crossings of the first and the last 30 ms), so a noise reads as a
// number of crossings only. Node loads the .ts files directly, because they hold only
// TypeScript that Node can erase.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url);
const { SOUNDS, SAMPLE_RATE } = await import(new URL('src/audio/sounds.ts', ROOT).href);
const { renderSound } = await import(new URL('src/audio/synth.ts', ROOT).href);

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node process/tools/render-sound.mjs <output folder>');
  process.exit(1);
}
mkdirSync(folder, { recursive: true });

function pitch(samples, from, to) {
  let crossings = 0;
  for (let i = Math.max(1, from); i < to; i++) {
    if (samples[i - 1] < 0 !== samples[i] < 0) crossings++;
  }
  return Math.round((crossings / 2 / ((to - from) / SAMPLE_RATE)) || 0);
}

function wav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return buffer;
}

console.log('id'.padEnd(14) + ['sec', 'peak', 'rms', 'startHz', 'endHz'].map((h) => h.padStart(9)).join(''));
for (const [id, def] of Object.entries(SOUNDS)) {
  const samples = renderSound(def.spec, SAMPLE_RATE);
  let peak = 0;
  let sum = 0;
  for (const v of samples) {
    peak = Math.max(peak, Math.abs(v));
    sum += v * v;
  }
  const win = Math.min(samples.length, Math.round(SAMPLE_RATE * 0.03));
  const row = [
    (samples.length / SAMPLE_RATE).toFixed(3),
    peak.toFixed(3),
    Math.sqrt(sum / samples.length).toFixed(3),
    pitch(samples, 0, win),
    pitch(samples, samples.length - win, samples.length),
  ];
  console.log(id.padEnd(14) + row.map((c) => String(c).padStart(9)).join(''));
  writeFileSync(join(folder, `${id}.wav`), wav(samples));
}
