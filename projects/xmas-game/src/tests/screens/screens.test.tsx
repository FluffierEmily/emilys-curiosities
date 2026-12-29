// The menus round the game, from the note to the album. The engine and the cutscene are stand-ins.
import '@curiosities/config/vitest-setup';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import App from '../../App';
import { ALL_HUNTERS } from '../../game/hunter-kinds';
import { ITEM_IDS } from '../../game/items';
import type { ItemId } from '../../game/types';
import { SAVE_KEY } from '../../save';
import { PauseMenu } from '../../screens/PauseMenu';
import {
  endRun,
  foundItem,
  getState,
  lapOne,
  meetHunter,
  openAlbum,
  pauseRun,
  quitRun,
  resetStore,
  resumeRun,
  startRun,
} from '../../store';

vi.mock('../../engine/GameView', () => ({ default: () => <div data-testid="game" /> }));
vi.mock('../../engine/CutsceneView', () => ({
  default: ({ children }: { children: ReactNode }) => <div data-testid="cutscene">{children}</div>,
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ controlsSeen: true }));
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

  test('lapOne mounts the cutscene, which goes on with one button and ends the run with the other', () => {
    render(<App />);
    click('Play');
    act(() => lapOne());
    expect(screen.getByTestId('game')).toBeInTheDocument();
    click('Play next lap');
    expect(getState().overlay).toBeNull();
    expect(screen.queryByTestId('cutscene')).not.toBeInTheDocument();
    expect(getState().ending).toBe(false);

    act(() => lapOne());
    click('End run');
    expect(getState().ending).toBe(true);
  });
});

describe('Album', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ controlsSeen: true }));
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
    expect(screen.getByLabelText('Items found')).toHaveTextContent('1 / 17');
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
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.queryByTestId('cutscene')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Items found')).toBeInTheDocument();
  });
});

describe('End screen', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ controlsSeen: true }));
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

  test('a run that ended in the cabin shows Cabin in place of the lap', () => {
    render(<App />);
    act(() => {
      startRun();
      lapOne();
      quitRun();
      endRun({ time: 120, defeated: 9, lap: 2 });
    });
    expect(screen.getByText('Cabin')).toBeInTheDocument();
    expect(screen.queryByText('Lap 2')).not.toBeInTheDocument();
  });
});

describe('Mute button', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ noteSeen: true, controlsSeen: true }));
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
});

describe('Hunter card', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ controlsSeen: true }));
    resetStore();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const wait = () => act(() => vi.advanceTimersByTime(600));

  const meet = (kind: (typeof ALL_HUNTERS)[number]) => {
    act(() => {
      startRun();
      meetHunter(kind);
    });
  };

  test('every hunter has a card with a picture, and it shows once, also on a new visit', () => {
    render(<App />);
    for (const kind of ALL_HUNTERS) {
      meet(kind);
      expect(screen.getByTestId('hunter-scene').childElementCount).toBeGreaterThan(1);
      act(() => resumeRun());
    }
    act(() => resetStore());
    meet('lemon');
    expect(getState().overlay).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('a tap or a key in the first half second does not close it, and later each does', () => {
    render(<App />);
    meet('yuleCat');
    expect(screen.getByRole('dialog', { name: 'Yule Cat' })).toHaveTextContent('Shift to curl');
    expect(screen.getByRole('dialog')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Go on' }));
    fireEvent.keyDown(window, { key: ' ' });
    expect(getState().overlay).toBe('hunter');
    wait();
    // A key that she still holds from the game is no answer.
    fireEvent.keyDown(window, { key: ' ', repeat: true });
    expect(getState().overlay).toBe('hunter');
    fireEvent.keyDown(window, { key: ' ' });
    expect(getState().overlay).toBeNull();

    meet('krampus');
    act(() => meetHunter('krampus'));
    wait();
    fireEvent.click(screen.getByRole('button', { name: 'Go on' }));
    expect(getState().overlay).toBeNull();
  });

  test('it does not take the place of another menu', () => {
    startRun();
    pauseRun();
    meetHunter('lemon');
    expect(getState().overlay).toBe('pause');
    expect(getState().save.hunters).toEqual([]);
  });
});

describe('Pause menu', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ controlsSeen: true }));
    resetStore();
  });

  const holding = (held: Partial<Record<ItemId, number>>, revivesLeft = 0) => ({
    time: 125.7,
    defeated: 3,
    lap: 1,
    items: { ...(Object.fromEntries(ITEM_IDS.map((id) => [id, 0])) as Record<ItemId, number>), ...held },
    revivesLeft,
  });

  test('the pause menu shows the time and what the copies of each held item do together, and no list without items', () => {
    startRun();
    pauseRun(holding({ mocha: 2, pjs: 1, necklace: 2 }, 1));
    render(<PauseMenu />);
    expect(screen.getByLabelText('Time')).toHaveTextContent('2:05');
    const [mocha, pjs, necklace, ...rest] = screen.getAllByRole('listitem');
    expect(rest).toEqual([]);
    expect(mocha).toHaveTextContent('Mocha ×2+30% move speed');
    expect(pjs).toHaveTextContent('Christmas PJs+1 health a second');
    // One of the two revives is used.
    expect(necklace).toHaveTextContent('Heart necklace ×2Revive once with full health');

    act(() => {
      resumeRun();
      pauseRun(holding({}));
    });
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('Controls', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStore();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

  test('they show before the first run ever, hold it, and do not show again', () => {
    render(<App />);
    click('Play');
    expect(screen.getByRole('dialog', { name: 'Controls' })).toHaveTextContent('WASD to run');
    // A reload before she closes them shows them again.
    act(() => resetStore());
    click('Play');
    click('Start');
    expect(getState().overlay).toBeNull();

    act(() => resetStore());
    act(() => startRun());
    expect(getState().overlay).toBeNull();
  });

  test('on a touch screen they show the gestures', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<App />);
    click('Play');
    const dialog = screen.getByRole('dialog', { name: 'Controls' });
    for (const hint of ['Slide to run', 'Flick to dash', 'Hold still to curl']) expect(dialog).toHaveTextContent(hint);
  });

  test('the pause menu opens them, and the button and Escape go back to it', () => {
    render(<App />);
    click('Play');
    click('Start');
    act(() => pauseRun());
    click('Controls');
    click('Back');
    expect(getState().overlay).toBe('pause');
    click('Controls');
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.keyDown(window, { key: 'Escape', repeat: true });
    expect(getState().overlay).toBe('pause');
  });
});
