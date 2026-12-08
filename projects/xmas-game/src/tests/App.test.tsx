import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../App';
import type { EngineOptions } from '../engine/engine';
import { resetStore } from '../store';

// Pixi needs WebGL, which happy-dom lacks, so the engine is replaced with a stub.
const engine = vi.hoisted(() => ({
  startEngine: vi.fn(),
  destroy: vi.fn(),
}));
vi.mock('../engine/engine', () => ({ startEngine: engine.startEngine }));

beforeEach(() => {
  resetStore();
  engine.startEngine.mockReset();
  engine.destroy.mockReset();
  engine.startEngine.mockResolvedValue({ destroy: engine.destroy });
});

/** Options passed to the most recent `startEngine` call. */
function lastOptions(): EngineOptions {
  return engine.startEngine.mock.calls.at(-1)![1] as EngineOptions;
}

test('shows the title screen with a play button and no link home', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Xmas Game');
  expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('title', 'Play');
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

test('play starts the engine, and the end of a run shows the survival time', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  expect(screen.getByTestId('game')).toBeInTheDocument();
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));

  act(() => lastOptions().onOver({ time: 125.7, defeated: 30 }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Survived');
  expect(screen.getByText('2:05')).toBeInTheDocument();
  expect(engine.destroy).toHaveBeenCalledTimes(1);
});

test('play again starts a fresh engine', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));
  act(() => lastOptions().onOver({ time: 3, defeated: 0 }));

  fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(2));
  expect(engine.startEngine.mock.calls[1][0]).not.toBe(engine.startEngine.mock.calls[0][0]);
});

test('under StrictMode the double mount leaves one live engine', async () => {
  const engines = [{ destroy: vi.fn() }, { destroy: vi.fn() }];
  engine.startEngine.mockResolvedValueOnce(engines[0]).mockResolvedValueOnce(engines[1]);
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(engines[0].destroy).toHaveBeenCalledTimes(1));
  const [first, second] = engine.startEngine.mock.calls.map((c) => c[1] as EngineOptions);
  expect(first.signal.aborted).toBe(true);
  expect(second.signal.aborted).toBe(false);
  expect(engines[1].destroy).not.toHaveBeenCalled();

  act(() => second.onOver({ time: 61, defeated: 4 }));
  expect(screen.getByText('1:01')).toBeInTheDocument();
  expect(engines[1].destroy).toHaveBeenCalledTimes(1);
});

test('an engine that finishes starting after unmount is destroyed', async () => {
  let resolve!: (e: { destroy: () => void }) => void;
  engine.startEngine.mockReturnValue(new Promise((r) => (resolve = r)));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  await waitFor(() => expect(engine.startEngine).toHaveBeenCalledTimes(1));
  expect(lastOptions().signal.aborted).toBe(false);

  act(() => lastOptions().onOver({ time: 1, defeated: 0 }));
  expect(lastOptions().signal.aborted).toBe(true);
  await act(async () => resolve({ destroy: engine.destroy }));
  expect(engine.destroy).toHaveBeenCalledTimes(1);
});
