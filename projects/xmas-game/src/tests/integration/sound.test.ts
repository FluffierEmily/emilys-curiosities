// The engine plays the sounds of the game events, plays `over` once, and holds the sound still
// on a hidden page. The real engine and input run over the real player and a stand-in context.
import { vi } from 'vitest';
import { createAudio, type ContextLike } from '../../audio/audio';
import { SOUND_IDS, type SoundId } from '../../audio/sounds';
import { startHarness, stopHarness } from './harness';

vi.mock('pixi.js', () => import('../engine/pixi-stub'));
afterEach(() => {
  stopHarness();
  vi.useRealTimers();
});

/** A context that records the sounds started and whether it runs. */
function standIn() {
  const started: SoundId[] = [];
  const log = { running: true, resumes: 0, suspends: 0 };
  const ids = new Map<unknown, SoundId>();
  let made = 0;
  const makeContext = (): ContextLike => ({
    destination: {},
    createBuffer: (_c, length) => {
      const data = new Float32Array(length);
      const buffer = { getChannelData: () => data };
      ids.set(buffer, SOUND_IDS[made++]);
      return buffer;
    },
    createBufferSource: () => {
      const source = {
        buffer: null as unknown,
        playbackRate: { value: 1 },
        connect: () => undefined,
        start: () => {
          started.push(ids.get(source.buffer)!);
        },
      };
      return source;
    },
    createGain: () => ({ gain: { value: 1 }, connect: () => undefined }),
    suspend: async () => {
      log.running = false;
      log.suspends++;
    },
    resume: async () => {
      log.running = true;
      log.resumes++;
    },
  });
  return { player: createAudio(makeContext), started, log };
}

async function start() {
  const s = standIn();
  const h = await startHarness({ callbacks: { audio: s.player } });
  return { ...s, h };
}

test('before a touch play does nothing and throws nothing, after the unlock a double tap plays dash once', async () => {
  const { player, started, h } = await start();
  expect(() => player.play('dash')).not.toThrow();
  h.tap(1, 100, 500);
  h.tap(2, 100, 500);
  h.advance(0.2);
  expect(h.state.player.dashCharges).toBe(0);
  expect(started).toEqual([]);

  player.unlock();
  h.state.player.dashCharges = 1;
  h.advance(1);
  h.tap(3, 100, 500);
  h.tap(4, 100, 500);
  h.advance(0.3);
  expect(started.filter((id) => id === 'dash')).toHaveLength(1);
});

test('muted, a dash and the end of a run start no sound', async () => {
  const { player, started, log, h } = await start();
  player.unlock();
  player.setMuted(true);
  expect(log.running).toBe(false);
  h.tap(1, 100, 500);
  h.tap(2, 100, 500);
  h.advance(0.3);
  expect(h.state.player.dashCharges).toBeLessThan(2);
  h.engine.end();
  expect(started).toEqual([]);
});

test('a hidden page suspends the sound and the return wakes it, unless muted', async () => {
  const { player, log, h } = await start();
  player.unlock();
  expect(log.running).toBe(true);
  h.setHidden(true);
  expect(log.running).toBe(false);
  h.setHidden(false);
  expect(log.running).toBe(true);

  player.setMuted(true);
  h.setHidden(true);
  h.setHidden(false);
  expect(log.running).toBe(false);
});

test('the pause keeps the sound awake, so the menus can click', async () => {
  const { player, started, log, h } = await start();
  player.unlock();
  h.engine.setPaused(true);
  expect(log.running).toBe(true);
  player.play('click');
  expect(started).toEqual(['click']);
});

test('her health reaching 0 plays over once', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout'] });
  const onOver = vi.fn();
  const s = standIn();
  const h = await startHarness({ callbacks: { audio: s.player, onOver } });
  s.player.unlock();
  h.state.player.health = 0;
  h.advance(0.1);
  vi.advanceTimersByTime(1000);
  expect(onOver).toHaveBeenCalledTimes(1);
  h.engine.end();
  expect(s.started.filter((id) => id === 'over')).toHaveLength(1);
});
