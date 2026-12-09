// The game view mounts one engine for each run and passes the store's changes to it in the
// same task as the change.
import { StrictMode } from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import GameView from '../../engine/GameView';
import type { EngineOptions } from '../../engine/engine';
import { pauseRun, quitRun, resetStore, startRun } from '../../store';

// Pixi needs WebGL, which happy-dom lacks, so the engine is replaced with a stub.
const engine = vi.hoisted(() => ({
  startEngine: vi.fn(),
  setPaused: vi.fn(),
  end: vi.fn(),
  destroy: vi.fn(),
}));
vi.mock('../../engine/engine', () => ({ startEngine: engine.startEngine }));

function stub() {
  return { setPaused: engine.setPaused, end: engine.end, destroy: engine.destroy };
}

beforeEach(() => {
  resetStore();
  startRun();
  for (const f of Object.values(engine)) f.mockReset();
  engine.startEngine.mockResolvedValue(stub());
});

function lastOptions(): EngineOptions {
  return engine.startEngine.mock.calls.at(-1)![1] as EngineOptions;
}

test('under StrictMode the double mount leaves one live engine', async () => {
  const engines = [
    { ...stub(), destroy: vi.fn() },
    { ...stub(), destroy: vi.fn() },
  ];
  engine.startEngine.mockResolvedValueOnce(engines[0]).mockResolvedValueOnce(engines[1]);
  const view = render(
    <StrictMode>
      <GameView />
    </StrictMode>,
  );
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(engines[0].destroy).toHaveBeenCalledTimes(1));
  const [first, second] = engine.startEngine.mock.calls.map((c) => c[1] as EngineOptions);
  expect(first.signal.aborted).toBe(true);
  expect(second.signal.aborted).toBe(false);
  expect(engines[1].destroy).not.toHaveBeenCalled();

  view.unmount();
  expect(engines[1].destroy).toHaveBeenCalledTimes(1);
});

test('a new run starts a fresh engine', async () => {
  const view = render(<GameView key={1} />);
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(engine.setPaused).toHaveBeenCalled());
  view.rerender(<GameView key={2} />);
  expect(engine.destroy).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(2));
  expect(engine.startEngine.mock.calls[1][0]).not.toBe(engine.startEngine.mock.calls[0][0]);
});

test('an engine that finishes starting after unmount is destroyed', async () => {
  let resolve!: (e: ReturnType<typeof stub>) => void;
  engine.startEngine.mockReturnValue(new Promise((r) => (resolve = r)));
  const view = render(<GameView />);
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));
  expect(lastOptions().signal.aborted).toBe(false);

  view.unmount();
  expect(lastOptions().signal.aborted).toBe(true);
  await act(async () => resolve(stub()));
  expect(engine.destroy).toHaveBeenCalledTimes(1);
});

test('the pause menu holds the engine and ending the run ends it, each in the same task', async () => {
  render(<GameView />);
  await waitFor(() => expect(engine.setPaused).toHaveBeenCalledWith(false));
  act(() => {
    pauseRun();
    expect(engine.setPaused).toHaveBeenLastCalledWith(true);
    quitRun();
    expect(engine.end).toHaveBeenCalledTimes(1);
  });
});

test('an engine that is still loading when the run pauses starts held', async () => {
  let resolve!: (e: ReturnType<typeof stub>) => void;
  engine.startEngine.mockReturnValue(new Promise((r) => (resolve = r)));
  render(<GameView />);
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));
  act(() => pauseRun());
  expect(engine.setPaused).not.toHaveBeenCalled();
  await act(async () => resolve(stub()));
  expect(engine.setPaused).toHaveBeenLastCalledWith(true);
});
