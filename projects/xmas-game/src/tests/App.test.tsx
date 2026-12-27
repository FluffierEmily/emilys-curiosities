import '@curiosities/config/vitest-setup';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../App';
import { cutsceneDone, endRun, getState, lapOne, pauseRun, resetStore } from '../store';

vi.mock('../engine/GameView', () => ({ default: () => <div data-testid="game" /> }));
vi.mock('../engine/CutsceneView', () => ({
  default: ({ onDone }: { onDone: () => void }) => (
    <button type="button" data-testid="cutscene" onClick={onDone}>
      cutscene
    </button>
  ),
}));

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

test('with an empty storage the note shows, and after play a new visit shows the title', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Album' })).not.toBeInTheDocument();
  click('Play');
  expect(screen.getByTestId('game')).toBeInTheDocument();

  act(() => resetStore());
  expect(getState().screen).toBe('title');
  expect(screen.getByRole('button', { name: 'Album' })).toBeInTheDocument();
});

test('the title shows the best time once a run has ended', () => {
  render(<App />);
  click('Play');
  act(() => endRun({ time: 125.7, defeated: 3, lap: 1 }));
  act(() => resetStore());
  expect(screen.getByLabelText('Best time')).toHaveTextContent('2:05');
});

test('the pause menu keeps the game, resumes with the button and Escape, and end run sets ending', () => {
  render(<App />);
  click('Play');
  act(() => pauseRun());
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByTestId('game')).toBeInTheDocument();

  click('Resume');
  expect(getState().overlay).toBeNull();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  act(() => pauseRun());
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(getState().overlay).toBeNull();

  act(() => pauseRun());
  click('End run');
  expect(getState().ending).toBe(true);
});

test('lapOne mounts the cutscene, and its end shows the prompt', () => {
  render(<App />);
  click('Play');
  act(() => lapOne());
  expect(screen.getByTestId('game')).toBeInTheDocument();
  fireEvent.click(screen.getByTestId('cutscene'));
  expect(getState().overlay).toBe('prompt');
  expect(screen.queryByTestId('cutscene')).not.toBeInTheDocument();
  expect(screen.getByRole('dialog', { name: 'Keep going?' })).toBeInTheDocument();
});

test('the prompt goes on with one button and ends the run with the other', () => {
  render(<App />);
  click('Play');
  act(() => {
    lapOne();
    cutsceneDone();
  });
  click('Keep going');
  expect(getState().overlay).toBeNull();
  expect(getState().ending).toBe(false);

  act(() => {
    lapOne();
    cutsceneDone();
  });
  click('End run');
  expect(getState().ending).toBe(true);
});
