import '@curiosities/config/vitest-setup';
import { act, render, screen } from '@testing-library/react';
import { ITEM_IDS } from '../../game/items';
import type { ItemId } from '../../game/types';
import { PauseMenu } from '../../screens/PauseMenu';
import { pauseRun, resetStore, resumeRun, startRun } from '../../store';

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

const holding = (held: Partial<Record<ItemId, number>>) => ({
  time: 125.7,
  defeated: 3,
  lap: 1,
  items: { ...(Object.fromEntries(ITEM_IDS.map((id) => [id, 0])) as Record<ItemId, number>), ...held },
});

test('the pause menu shows the time and each held item with its count, and no list without items', () => {
  startRun();
  pauseRun(holding({ mocha: 2, pjs: 1 }));
  render(<PauseMenu />);
  expect(screen.getByLabelText('Time')).toHaveTextContent('2:05');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByRole('listitem', { name: 'Mocha, 2' })).toHaveTextContent('2');

  act(() => {
    resumeRun();
    pauseRun(holding({}));
  });
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});
