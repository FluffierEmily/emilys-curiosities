// The game view mounts one engine for each run and passes the store's changes to it in the
// same task as the change.
import { StrictMode } from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import GameView from '../../engine/GameView';
import type { EngineOptions } from '../../engine/engine';
import { closeControls, pauseRun, quitRun, resetStore, startRun } from '../../store';

// Pixi needs WebGL, which happy-dom lacks, so the engine is replaced with a stub.
const engine = vi.hoisted(() => ({
  startEngine: vi.fn(),
  setPaused: vi.fn(),
  end: vi.fn(),
  destroy: vi.fn(),
}));
vi.mock('../../engine/engine', () => ({ startEngine: engine.startEngine }));
// The view loads the cutscene's chunk early; its Pixi is not needed here.
vi.mock('../../engine/cutscene', () => ({}));

function stub() {
  return { setPaused: engine.setPaused, end: engine.end, destroy: engine.destroy };
}

beforeEach(() => {
  resetStore();
  startRun();
  closeControls();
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

test('an engine chunk that fails to load reloads the page once, and not a second time', async () => {
  // A new service worker has deleted the chunk: the import fails.
  vi.resetModules();
  vi.doMock('../../engine/engine', () => {
    throw new Error('the chunk is gone');
  });
  const { default: FreshView } = await import('../../engine/GameView');
  const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  sessionStorage.clear();
  try {
    const first = render(<FreshView />);
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    first.unmount();
    // After the reload the chunk still fails: the failure shows, and the page stays.
    const again = render(<FreshView />);
    await waitFor(() => expect(again.getByText("The game couldn't start on this device.")).toBeTruthy());
    expect(reload).toHaveBeenCalledTimes(1);
  } finally {
    vi.doUnmock('../../engine/engine');
    reload.mockRestore();
    error.mockRestore();
    sessionStorage.clear();
  }
});
