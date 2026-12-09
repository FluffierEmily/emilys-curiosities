import { act, render, screen } from '@testing-library/react';
import App from '../../App';
import { endRun, resetStore, startRun } from '../../store';

vi.mock('../../engine/GameView', () => ({ default: () => <div data-testid="game" /> }));
vi.mock('../../engine/CutsceneView', () => ({ default: () => <div /> }));

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

test('a run that beats the best time shows New best, and a shorter one shows the best time', () => {
  render(<App />);
  act(() => {
    startRun();
    endRun({ time: 90, defeated: 4, lap: 2 });
  });
  expect(screen.getByText('New best')).toBeInTheDocument();
  expect(screen.getByLabelText('Your time')).toHaveTextContent('1:30');

  act(() => {
    startRun();
    endRun({ time: 20, defeated: 1, lap: 1 });
  });
  expect(screen.queryByText('New best')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Best time')).toHaveTextContent('1:30');
  expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Album' })).toBeInTheDocument();
});
