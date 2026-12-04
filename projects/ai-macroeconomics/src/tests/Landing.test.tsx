import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';

test('the progress track has a clickable checkpoint for each section', () => {
  render(<App />);
  const track = screen.getByRole('navigation', { name: /reading progress/i });
  const pins = within(track).getAllByRole('button');
  expect(pins.map((p) => p.getAttribute('aria-label'))).toEqual(['The problem', 'The package', 'Step by step']);
});

test('the walkthrough shows all ten steps without a stepper', () => {
  render(<App />);
  for (let n = 1; n <= 10; n++) expect(screen.getByText(new RegExp(`step ${n} of 10`, 'i'))).toBeInTheDocument();
  expect(screen.queryByText(/show all steps/i)).toBeNull();
  const walkthrough = document.getElementById('walkthrough')!;
  expect(within(walkthrough).queryByRole('button', { name: /^(next|back|previous)/i })).toBeNull();
});

test('clicking a map node opens its details with counterarguments', () => {
  render(<App />);
  const map = document.getElementById('diagram')!;
  fireEvent.click(within(map).getByRole('button', { name: /^citizen dividend/i }));
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('heading', { name: 'Citizen dividend' })).toBeInTheDocument();
  const summaries = [...dialog.querySelectorAll('summary')].map((s) => s.textContent ?? '');
  expect(summaries.some((t) => /counterarguments/i.test(t))).toBe(true);
});
