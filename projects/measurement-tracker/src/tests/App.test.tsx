import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { formatDay, today } from '../data/dates';
import { resetStoreForTests, STORAGE_KEY } from '../data/store';

/** Pretends the window is wide (popover beside the figure) or narrow (bottom sheet). */
function setWide(wide: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: wide && query.includes('min-width'),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  resetStoreForTests();
  window.location.hash = '';
  window.confirm = vi.fn(() => true);
  setWide(false);
});

/** Numbers render in the browser's locale, so build expectations the same way. */
const n = (x: number) => x.toLocaleString(undefined, { maximumFractionDigits: 1 });

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

test('tapping a body part opens its popover, and a new measurement shows in the logs and on the figure', () => {
  const { container } = render(<App />);
  const part = () => container.querySelector('[data-part="waist"]')!;
  expect(part()).toHaveAttribute('data-status', 'empty');

  fireEvent.click(part());
  const dialog = screen.getByRole('dialog', { name: 'Waist' });
  expect(window.location.hash).toBe('#/waist');
  expect(within(dialog).queryByRole('textbox')).toBeNull(); // the form stays hidden until + is pressed
  fireEvent.click(within(dialog).getByRole('button', { name: 'Add measurement' }));
  expect(within(dialog).getByRole('button', { name: 'Date: today' })).toBeInTheDocument();
  fireEvent.change(within(dialog).getByLabelText(/waist \(cm\)/i), { target: { value: '81.5' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  expect(within(dialog).queryByRole('textbox')).toBeNull();

  expect(within(dialog).getAllByText(`${n(81.5)} cm`)).toHaveLength(1); // the logs stay hidden until asked for
  fireEvent.click(within(dialog).getByRole('button', { name: 'Logs' }));
  const logs = within(dialog).getByRole('region', { name: 'Logs' });
  expect(within(logs).getByRole('heading', { name: 'Logs' })).toBeInTheDocument();
  expect(within(logs).getByText(`${n(81.5)} cm`)).toBeInTheDocument();
  expect(part()).toHaveAttribute('data-status', 'fresh');
  expect(part()).toHaveTextContent(n(81.5));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).series.waist[0]).toMatchObject({ date: today(), value: 81.5 });

  fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('on wide screens the popover sits beside the figure and switches between parts', () => {
  setWide(true);
  const { container } = render(<App />);
  fireEvent.click(container.querySelector('[data-part="chest"]')!);
  const popover = screen.getByRole('dialog', { name: 'Chest' });
  expect(popover.tagName).not.toBe('DIALOG');
  expect(container.querySelector('dialog')).toBeNull();
  expect(window.location.hash).toBe('#/chest');

  fireEvent.click(container.querySelector('[data-part="hips"]')!);
  expect(screen.getByRole('dialog', { name: 'Hips' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog', { name: 'Chest' })).toBeNull();
  expect(window.location.hash).toBe('#/hips');

  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('invalid input shows an error and saves nothing', () => {
  go('#/weight');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Add measurement' }));
  fireEvent.change(screen.getByLabelText(/weight \(kg\)/i), { target: { value: 'lots' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/number/i);
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.getByRole('button', { name: 'Add measurement' })).toBeInTheDocument();
});

test('weight lives on the weight block, shows the change since last time, and follows the unit switch', () => {
  const { container } = render(<App />);
  fireEvent.click(container.querySelector('[data-part="weight"]')!);
  const dialog = screen.getByRole('dialog', { name: 'Weight' });
  const add = (value: string, date: string) => {
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add measurement' }));
    fireEvent.change(within(dialog).getByLabelText(/weight \(/i), { target: { value } });
    fireEvent.change(dialog.querySelector('input[type="date"]')!, { target: { value: date } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  };
  add('80', '2026-11-01');
  add('79.2', '2026-11-08');
  expect(within(dialog).getAllByText(`−${n(0.8)} kg`)).toHaveLength(2); // since last, and since the first entry
  expect(within(dialog).getByRole('img', { name: /weight trend chart/i })).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

  const block = container.querySelector('[data-part="weight"]')!;
  expect(block).toHaveTextContent(`${n(79.2)} kg`);
  fireEvent.click(screen.getByRole('radio', { name: 'in' }));
  expect(block).toHaveTextContent(`${n(174.6)} lb`);
});

test('the chart zooms to a recent range and back out', () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      series: {
        hips: [
          { id: 'a', date: '2025-01-01', value: 100 },
          { id: 'b', date: '2025-06-01', value: 98 },
          { id: 'c', date: '2025-12-01', value: 96 },
        ],
      },
      settings: { units: 'metric', dueAfterDays: 7 },
    }),
  );
  resetStoreForTests();
  go('#/hips');
  const { container } = render(<App />);
  const start = () => container.querySelector('[data-axis="start"]')!.textContent;
  expect(start()).toBe(formatDay('2025-01-01', 'long'));

  fireEvent.click(screen.getByRole('button', { name: '3M' }));
  expect(screen.getByRole('button', { name: '3M' })).toHaveAttribute('aria-pressed', 'true');
  expect(start()).toBe(formatDay('2025-09-01', 'long'));

  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  expect(start()).toBe(formatDay('2025-01-01', 'long'));
});

test('importing a backup replaces the data; a foreign file changes nothing', async () => {
  go('#/settings');
  render(<App />);
  const input = screen.getByLabelText('Backup file');
  const upload = async (contents: string) => {
    const file = new File([contents], 'backup.json', { type: 'application/json' });
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });
  };

  await upload('{"something":"else"}');
  expect(await screen.findByText(/not a Measurement Tracker export/)).toBeInTheDocument();

  await upload(
    JSON.stringify({
      version: 1,
      series: { hips: [{ id: 'x', date: '2026-12-01', value: 99 }] },
      settings: { units: 'metric', dueAfterDays: 7 },
    }),
  );
  expect(await screen.findByText('Imported 1 measurement.')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).series.hips[0].value).toBe(99);
});

test('saving an edit without changing the value keeps the stored precision', () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      series: { waist: [{ id: 'w', date: '2026-12-01', value: 80 }] },
      settings: { units: 'imperial', dueAfterDays: 7 },
    }),
  );
  resetStoreForTests();
  go('#/waist');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Logs' }));
  fireEvent.click(screen.getByRole('button', { name: /^edit/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).series.waist[0].value).toBe(80);
});
