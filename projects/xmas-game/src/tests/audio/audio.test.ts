// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createAudio } from '../../audio/audio';
import type { ContextLike } from '../../audio/audio';
import { LONG_SOUNDS, SAMPLE_RATE, SOUNDS, SOUND_IDS } from '../../audio/sounds';
import { renderSound, soundLength } from '../../audio/synth';

function standIn() {
  const started: number[] = [];
  const ctx = {
    destination: {},
    createBuffer: (_c: number, length: number) => ({ getChannelData: () => new Float32Array(length) }),
    createBufferSource: () => ({
      buffer: null,
      playbackRate: { value: 1 },
      connect: () => undefined,
      start: () => void started.push(1),
    }),
    createGain: () => ({ gain: { value: 1 }, connect: () => undefined }),
    suspend: vi.fn(() => Promise.resolve()),
    resume: vi.fn(() => Promise.resolve()),
  } satisfies ContextLike;
  return { ctx, started };
}

function unlocked() {
  const s = standIn();
  const player = createAudio(() => s.ctx);
  player.unlock();
  return { ...s, player };
}

describe('sounds', () => {
  it.each(SOUND_IDS)('%s renders clean and within its length', (id) => {
    const spec = SOUNDS[id].spec;
    const samples = renderSound(spec, SAMPLE_RATE);
    let peak = 0;
    for (const v of samples) {
      expect(Number.isNaN(v)).toBe(false);
      peak = Math.max(peak, Math.abs(v));
    }
    expect(peak).toBeGreaterThan(0);
    expect(peak).toBeLessThanOrEqual(1);
    expect(soundLength(spec)).toBeLessThanOrEqual(LONG_SOUNDS.includes(id) ? 1.2 : 0.5);
  });
});

describe('player', () => {
  it('does nothing before unlock', () => {
    const s = standIn();
    const player = createAudio(() => s.ctx);
    expect(() => player.play('dash')).not.toThrow();
    expect(s.started).toHaveLength(0);
  });

  it('plays silently where there is no AudioContext', () => {
    const player = createAudio(() => null);
    player.unlock();
    expect(() => player.play('dash')).not.toThrow();
  });

  it('drops a second pop inside its gap', () => {
    const { player, started } = unlocked();
    player.play('pop');
    player.play('pop');
    expect(started).toHaveLength(1);
  });

  it('drops a ninth sound while a warning still plays, but keeps a warning', () => {
    const { player, started } = unlocked();
    player.play('horn');
    for (const id of ['dash', 'warp', 'splash', 'boom', 'leap', 'curlBlast', 'portal'] as const) player.play(id);
    expect(started).toHaveLength(8);
    player.play('chest');
    expect(started).toHaveLength(8);
    player.play('bell');
    expect(started).toHaveLength(9);
  });

  it('a context that stays suspended after the first gesture runs after the second, and then plays', () => {
    const s = standIn();
    let resumes = 0;
    const ctx = {
      ...s.ctx,
      state: 'suspended',
      resume: vi.fn(() => {
        resumes++;
        if (resumes >= 2) ctx.state = 'running';
        return resumes === 1 ? Promise.reject(new Error('no gesture')) : Promise.resolve();
      }),
    };
    const player = createAudio(() => ctx);
    expect(player.unlock()).toBe(false);
    expect(player.unlock()).toBe(true);
    player.play('dash');
    expect(s.started).toHaveLength(1);
  });

  it('muting suspends the context and starts nothing', () => {
    const { player, ctx, started } = unlocked();
    ctx.resume.mockClear();
    player.setMuted(true);
    expect(ctx.suspend).toHaveBeenCalled();
    player.play('dash');
    expect(started).toHaveLength(0);
    player.resume();
    expect(ctx.resume).not.toHaveBeenCalled();
    player.setMuted(false);
    player.play('dash');
    expect(started).toHaveLength(1);
  });
});
