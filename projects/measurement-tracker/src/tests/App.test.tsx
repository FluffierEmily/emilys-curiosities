import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { today } from '../data/dates';
import { resetStoreForTests, STORAGE_KEY } from '../data/store';
import { DRAFT_KEY } from '../views/CheckInView';

beforeEach(() => {
  resetStoreForTests();
  window.location.hash = '';
  window.confirm = vi.fn(() => true);
});

/** Numbers render in the browser's locale, so build expectations the same way. */
const n = (x: number) => x.toLocaleString(undefined, { maximumFractionDigits: 1 });

function go(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

test('tapping a body part opens its panel, and a new measurement shows in history and on the figure', () => {
  const { container } = render(<App />);
  const band = container.querySelector('[data-part="waist"]')!;
  expect(band).toHaveAttribute('data-status', 'empty');

  fireEvent.click(band);
  const panel = screen.getByRole('region', { name: 'Waist' });
  fireEvent.change(within(panel).getByLabelText(/waist \(cm\)/i), { target: { value: '81.5' } });
  fireEvent.click(within(panel).getByRole('button', { name: 'Add' }));

  expect(within(panel).getAllByText(`${n(81.5)} cm`)).toHaveLength(2); // the latest value and the history row
  expect(container.querySelector('[data-part="waist"]')).toHaveAttribute('data-status', 'fresh');
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).series.waist[0]).toMatchObject({ date: today(), value: 81.5 });
});

test('invalid input shows an error and saves nothing', () => {
  go('#/weight');
  render(<App />);
  fireEvent.change(screen.getByLabelText(/weight \(kg\)/i), { target: { value: 'lots' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/number/i);
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
});

test('weight entries show the change since last time, in the chosen units', () => {
  go('#/weight');
  render(<App />);
  const add = (value: string, date: string) => {
    fireEvent.change(screen.getByLabelText(/weight \(/i), { target: { value } });
    fireEvent.change(screen.getAllByLabelText('Date')[0], { target: { value: date } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  };
  add('80', '2026-11-01');
  add('79.2', '2026-11-08');
  expect(screen.getAllByText(`−${n(0.8)} kg`)).toHaveLength(2); // since last, and since the first entry
  expect(screen.getByRole('img', { name: /weight trend chart/i })).toBeInTheDocument();

  go('#/settings');
  fireEvent.click(screen.getByRole('radio', { name: /imperial/i }));
  go('#/weight');
  expect(screen.getAllByText(`${n(174.6)} lb`).length).toBeGreaterThan(0);
});

test('a check-in steps through every series, skips, survives a reload, and saves on one date', () => {
  go('#/check-in');
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-01' } });
  fireEvent.click(screen.getByRole('button', { name: 'Start check-in' }));

  fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '70' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.change(screen.getByLabelText('Neck'), { target: { value: '35' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));

  // Close and reopen the app mid check-in.
  unmount();
  expect(JSON.parse(localStorage.getItem(DRAFT_KEY)!).step).toBe(2);
  render(<App />);
  expect(screen.getByLabelText('Shoulders')).toBeInTheDocument();

  for (let i = 0; i < 12; i++) fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
  expect(screen.getByRole('heading', { name: 'Review' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save 2 measurements' }));

  expect(screen.getByText('2 measurements added.')).toBeInTheDocument();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
  expect(stored.series.weight[0]).toMatchObject({ date: '2026-12-01', value: 70 });
  expect(stored.series.neck[0]).toMatchObject({ date: '2026-12-01', value: 35 });
  expect(stored.series).not.toHaveProperty('shoulders');
  expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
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
  go('#/body/waist');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^edit/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).series.waist[0].value).toBe(80);
});
