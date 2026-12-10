// The one player of the game. It creates the AudioContext at the first touch or key
// (`unlock`), renders every sound once into a buffer, and plays buffers. A test passes
// its own stand-in for the context to `createAudio`.
import { MASTER_VOLUME, MAX_VOICES, SAMPLE_RATE, SOUNDS, SOUND_IDS } from './sounds.ts';
import type { SoundId } from './sounds.ts';
import { renderSound, soundLength } from './synth.ts';

export interface BufferLike {
  getChannelData(channel: number): Float32Array;
}
export interface NodeLike {
  connect(target: unknown): unknown;
}
export interface GainLike extends NodeLike {
  gain: { value: number };
}
export interface SourceLike extends NodeLike {
  buffer: unknown;
  playbackRate: { value: number };
  start(when?: number): void;
}
export interface CompressorLike extends NodeLike {
  threshold: { value: number };
  knee: { value: number };
  ratio: { value: number };
  attack: { value: number };
  release: { value: number };
}
export interface ContextLike {
  destination: unknown;
  /** 'running', 'suspended', 'interrupted', or 'closed'. A stand-in without it counts as running. */
  state?: string;
  /** Absent in an old browser: the game volume then connects to the output directly. */
  createDynamicsCompressor?(): CompressorLike;
  createBuffer(channels: number, length: number, sampleRate: number): BufferLike;
  createBufferSource(): SourceLike;
  createGain(): GainLike;
  suspend(): Promise<void>;
  resume(): Promise<void>;
}

export type MakeContext = () => ContextLike | null;

/** The AudioContext of the browser, or null where there is none. */
function browserContext(): ContextLike | null {
  const g = globalThis as { AudioContext?: new () => ContextLike; webkitAudioContext?: new () => ContextLike };
  const Ctor = g.AudioContext ?? g.webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

export function createAudio(makeContext: MakeContext = browserContext) {
  let ctx: ContextLike | null = null;
  let master: GainLike | null = null;
  let tried = false;
  let muted = false;
  let paused = false;
  const buffers = new Map<SoundId, BufferLike>();
  const lastPlay = new Map<SoundId, number>();
  /** Real-time ends of the sounds that play. */
  let ends: number[] = [];

  const quiet = (p: Promise<void> | undefined) => {
    p?.catch(() => {});
  };
  const sync = () => {
    if (!ctx) return;
    quiet(muted || paused ? ctx.suspend() : ctx.resume());
  };
  const running = () => ctx !== null && (ctx.state === undefined || ctx.state === 'running');
  /** Tries to wake a context that does not run. A gesture or a later play may let it. */
  const wake = () => {
    if (ctx && !muted && !paused && !running()) {
      try {
        quiet(ctx.resume());
      } catch {
        // A browser that refuses to resume stays silent.
      }
    }
  };

  return {
    play(id: SoundId): void {
      if (!ctx || !master || muted || paused) return;
      if (!running()) {
        wake();
        return;
      }
      const buffer = buffers.get(id);
      if (!buffer) return;
      const def = SOUNDS[id];
      const now = performance.now();
      if (def.gap > 0 && now - (lastPlay.get(id) ?? -Infinity) < def.gap * 1000) return;
      ends = ends.filter((end) => end > now);
      if (ends.length >= MAX_VOICES && !def.keep) return;
      try {
        const rate = 1 + (Math.random() * 2 - 1) * def.spread;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = rate;
        const gain = ctx.createGain();
        gain.gain.value = def.volume;
        source.connect(gain);
        gain.connect(master);
        source.start(0);
        lastPlay.set(id, now);
        ends.push(now + (soundLength(def.spec) * 1000) / rate);
      } catch {
        // A sound that fails is a sound that does not play.
      }
    },
    setMuted(value: boolean): void {
      muted = value;
      sync();
    },
    /**
     * Call inside the handler of a touch or a key. Creates the context once and renders every
     * sound, and tries `resume()` at each call while the context does not run. Returns true when
     * the context runs, so that the caller can stop listening.
     */
    unlock(): boolean {
      let fresh = false;
      if (!ctx && !tried) {
        tried = true;
        try {
          ctx = makeContext();
          if (ctx) {
            master = ctx.createGain();
            master.gain.value = MASTER_VOLUME;
            if (ctx.createDynamicsCompressor) {
              // A limiter: the sum of many sounds does not clip at the output.
              const limiter = ctx.createDynamicsCompressor();
              limiter.threshold.value = -6;
              limiter.knee.value = 0;
              limiter.ratio.value = 20;
              limiter.attack.value = 0.003;
              limiter.release.value = 0.1;
              master.connect(limiter);
              limiter.connect(ctx.destination);
            } else {
              master.connect(ctx.destination);
            }
            for (const id of SOUND_IDS) {
              const samples = renderSound(SOUNDS[id].spec, SAMPLE_RATE);
              const buffer = ctx.createBuffer(1, samples.length, SAMPLE_RATE);
              buffer.getChannelData(0).set(samples);
              buffers.set(id, buffer);
            }
          }
        } catch {
          ctx = null;
          master = null;
          buffers.clear();
        }
        fresh = ctx !== null;
      }
      if (muted || paused) sync();
      else if (fresh) sync();
      else wake();
      return running() && !muted && !paused;
    },
    suspend(): void {
      paused = true;
      sync();
    },
    /** Wakes the context after a pause, unless it is muted. */
    resume(): void {
      paused = false;
      sync();
    },
  };
}

export type Audio = ReturnType<typeof createAudio>;

export const audio: Audio = createAudio();
