import '@curiosities/config/vitest-setup';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../../App';
import { endRun, foundItem, lapOne, openAlbum, resetStore, startRun } from '../../store';

vi.mock('../../engine/GameView', () => ({ default: () => <div data-testid="game" /> }));
vi.mock('../../engine/CutsceneView', () => ({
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

/** Plays a run to its end and opens the album from the end screen. */
function openAfterRun(setup: () => void) {
  render(<App />);
  act(() => {
    startRun();
    setup();
    endRun({ time: 10, defeated: 0, lap: 1 });
    openAlbum();
  });
}

test('an item found in a run has its row, and an item not found has none', () => {
  openAfterRun(() => foundItem('matcha'));
  expect(screen.getByText('Matcha latte')).toBeInTheDocument();
  expect(screen.getByText(/dash charge/)).toBeInTheDocument();
  expect(screen.queryByText('Mocha')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Items found')).toHaveTextContent('1 / 16');
  expect(screen.queryByRole('button', { name: 'Cabin' })).not.toBeInTheDocument();
});

test('the note opens again, and back goes to the list and then to the end screen', () => {
  openAfterRun(() => {});
  fireEvent.click(screen.getByRole('button', { name: 'Note' }));
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByLabelText('Items found')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument();
});

test('the cabin entry plays the cutscene and returns to the list', () => {
  openAfterRun(() => lapOne());
  fireEvent.click(screen.getByRole('button', { name: 'Cabin' }));
  fireEvent.click(screen.getByTestId('cutscene'));
  expect(screen.queryByTestId('cutscene')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Items found')).toBeInTheDocument();
});
