import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../../App';
import { SAVE_KEY } from '../../save';
import { getState, pauseRun, resetStore, startRun } from '../../store';

vi.mock('../../engine/GameView', () => ({ default: () => <div data-testid="game" /> }));
vi.mock('../../engine/CutsceneView', () => ({ default: () => <div /> }));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(SAVE_KEY, JSON.stringify({ noteSeen: true }));
  resetStore();
});

const stored = () => JSON.parse(localStorage.getItem(SAVE_KEY)!).muted;

test('the button on the title screen toggles muted and stores it', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
  expect(getState().save.muted).toBe(true);
  expect(stored()).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Unmute' }));
  expect(getState().save.muted).toBe(false);
  expect(stored()).toBe(false);
});

test('the button in the pause menu toggles muted before the run ends', () => {
  render(<App />);
  act(() => {
    startRun();
    pauseRun();
  });
  fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
  expect(getState().screen).toBe('playing');
  expect(getState().save.muted).toBe(true);
  expect(stored()).toBe(true);
});
