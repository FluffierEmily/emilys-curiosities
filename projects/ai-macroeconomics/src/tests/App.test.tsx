import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';

test('renders the Dignity Guarantee heading and a link home', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Dignity Guarantee');
  expect(screen.getByRole('link', { name: /all curiosities/i })).toHaveAttribute('href', '/');
});

test('the progress nav has a clickable checkpoint for each section', () => {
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

test('the stress-test summary has one row of figures per review', () => {
  render(<App />);
  const map = document.getElementById('diagram')!;
  const first = within(map).getByRole('list', { name: /first review \(claude opus 5\.5\) in numbers/i });
  const second = within(map).getByRole('list', { name: /second review \(claude fable 5\.2\) in numbers/i });
  expect(first).toHaveTextContent(/3\s*rounds.*14\s*counterarguments.*11\s*resolved.*3\s*accepted limitations/);
  expect(second).toHaveTextContent(/3\s*rounds.*14\s*counterarguments \(13 issues\).*8\s*resolved.*5\s*accepted limitations/);
});

test('clicking the N1 map card opens a dialog with counterarguments from both reviews', () => {
  render(<App />);
  const map = document.getElementById('diagram')!;
  fireEvent.click(within(map).getByRole('button', { name: /^cash floor:/i }));
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('heading', { name: 'Cash floor' })).toBeInTheDocument();
  const accordion = [...dialog.querySelectorAll('details')].find((d) => /^counterarguments/i.test(d.querySelector('summary')?.textContent ?? ''));
  expect(accordion).toBeDefined();
  const groups = within(accordion!).getAllByRole('heading', { level: 3 }).map((h) => h.textContent ?? '');
  expect(groups.some((t) => t.startsWith('First review (Claude Opus 5.5)'))).toBe(true);
  expect(groups.some((t) => t.startsWith('Second review (Claude Fable 5.2)'))).toBe(true);
});

test('each question follows the step it is about, and unsolved ones are flagged', () => {
  render(<App />);
  const step = document.getElementById('lp-step-9')!;
  expect(within(step).getByRole('heading', { level: 3 })).toHaveTextContent('Paying for it');
  const questions = [...step.querySelectorAll<HTMLElement>('section h4')];
  expect(questions[0]).toHaveTextContent(/^Does it really balance, or only on paper\? At the central estimate/);
  expect(questions[0].closest('section')).toHaveTextContent(/not solved/i);
  expect(document.querySelectorAll('[data-unsolved]')).toHaveLength(8);
  expect(document.body.textContent).not.toMatch(/sceptic|skeptic/i);
});

test('the page does not link to or mention another proposal', () => {
  render(<App />);
  const text = document.body.textContent ?? '';
  expect(text).not.toMatch(/abundance|earlier proposal|other proposal|alternative proposal/i);
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')!;
    expect(href === '/' || href.startsWith('http'), href).toBe(true);
  }
});
