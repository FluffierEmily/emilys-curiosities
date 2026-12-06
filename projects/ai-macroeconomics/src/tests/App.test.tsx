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

test('the walkthrough shows all thirteen steps without a stepper, and a pager dot for each', () => {
  render(<App />);
  for (let n = 1; n <= 13; n++) expect(screen.getByText(new RegExp(`step ${n} of 13`, 'i'))).toBeInTheDocument();
  // The pager is hidden until the walkthrough is on screen, so find it by its label.
  const pager = document.querySelector('nav[aria-label="Walkthrough steps"]')!;
  expect(pager.querySelectorAll('button')).toHaveLength(13);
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

test('the map says it is optional and its skip link moves focus to the step-by-step', () => {
  render(<App />);
  const map = document.getElementById('diagram')!;
  expect(map).toHaveTextContent(/the map is an optional overview/i);
  const skip = within(map).getByRole('link', { name: /skip to the step-by-step/i });
  expect(skip).toHaveAttribute('href', '#walkthrough');
  // The skip link comes before the map's first card button, so keyboard users meet it first.
  const firstCard = within(map).getByRole('button', { name: /^cash floor:/i });
  expect(skip.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  // jsdom does not scroll.
  Element.prototype.scrollIntoView ??= () => {};
  fireEvent.click(skip);
  expect(document.activeElement).toBe(document.getElementById('walkthrough'));
});

test('the last step shows the timeline of phases', () => {
  render(<App />);
  const step = document.getElementById('lp-step-13')!;
  expect(within(step).getByRole('heading', { level: 3 })).toHaveTextContent('Who gets the full standard, and when');
  const phases = within(step).getByRole('list', { name: /phases of the plan/i });
  const labels = [...phases.querySelectorAll('h5')].map((h) => h.textContent);
  expect(labels).toEqual([
    'Years 0–2Enact and build',
    'Year 2Launch',
    'Year 4Parents of young children',
    'Year 8All parents',
    'Year 15Steady state',
    'When fundedThe three remaining steps',
  ]);
  expect(step).toHaveTextContent(/rules that run in every phase/i);
});

test('each question follows the step it is about, and unsolved ones are flagged', () => {
  render(<App />);
  const step = document.getElementById('lp-step-12')!;
  expect(within(step).getByRole('heading', { level: 3 })).toHaveTextContent('Does it add up?');
  const questions = [...step.querySelectorAll<HTMLElement>('section h4')];
  expect(questions[0]).toHaveTextContent(/^Does it really balance, or only on paper\? At the central estimate/);
  expect(questions[0].closest('section')).toHaveTextContent(/not solved/i);
  expect(document.querySelectorAll('[data-unsolved]')).toHaveLength(8);
  expect(document.body.textContent).not.toMatch(/sceptic|skeptic/i);
});

test('each question chart has a title, a text alternative, a table and its source', () => {
  render(<App />);
  const charts = [...document.querySelectorAll<HTMLElement>('[data-question-chart]')];
  expect(charts).toHaveLength(17);
  for (const c of charts) {
    const title = c.querySelector('figcaption')?.textContent ?? '';
    expect(title.length).toBeGreaterThan(10);
    const img = within(c).getByRole('img');
    expect(img.getAttribute('aria-label')).toMatch(new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\. .*table below\\.$`));
    expect(c.querySelector('table')).not.toBeNull();
    expect(c).toHaveTextContent(/Source: /);
    // A chart follows the answer inside its question card.
    expect(c.closest('section')?.querySelector('h4')).not.toBeNull();
  }
});

test('the page does not link to or mention another proposal', () => {
  render(<App />);
  const text = document.body.textContent ?? '';
  expect(text).not.toMatch(/abundance|earlier proposal|other proposal|alternative proposal/i);
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')!;
    // In-page links (the map's skip link) must point at an element on the page.
    if (href.startsWith('#')) expect(document.getElementById(href.slice(1)), href).not.toBeNull();
    else expect(href === '/' || href.startsWith('http'), href).toBe(true);
  }
});

const calcDialog = () => document.querySelector<HTMLElement>('[data-calc-dialog]');

test('a calculation marker on the page opens its dialog; Esc closes it and focus returns to the marker', () => {
  render(<App />);
  const marker = document.querySelector<HTMLButtonElement>('[data-calc]')!;
  expect(marker).toHaveAccessibleName(/^how this figure was calculated:/i);
  marker.focus();
  fireEvent.click(marker);
  const dialog = calcDialog()!;
  expect(dialog).toHaveAttribute('role', 'dialog');
  expect(within(dialog).getByText('How it was calculated')).toBeInTheDocument();
  expect(dialog.contains(document.activeElement)).toBe(true);
  expect(document.documentElement.style.overflow).toBe('hidden');
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
  expect(calcDialog()).toBeNull();
  expect(document.activeElement).toBe(marker);
  expect(document.documentElement.style.overflow).toBe('');
});

test('a calculation marker shows a question mark', () => {
  render(<App />);
  const markers = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-calc]'));
  expect(markers.length).toBeGreaterThan(0);
  for (const m of markers) expect(m.querySelector('[aria-hidden]')).toHaveTextContent(/^\?$/);
});

test('the calculation dialog shows each input’s label and figure together, label first', () => {
  render(<App />);
  fireEvent.click(document.querySelector<HTMLButtonElement>('[data-calc="budgetSingle"]')!);
  const dialog = calcDialog()!;
  const figures = Array.from(dialog.querySelectorAll('[data-figure]')).map((f) => f.textContent?.replace(/\s+/g, ' ').trim());
  expect(figures).toEqual(
    expect.arrayContaining(['Housing with utilities: $17,568', 'Food $4,288', 'Transport $8,611', 'Phone $1,763', 'Clothing $3,526', 'Social life $3,549']),
  );
  // Every input row holds its figures inside labelled elements, never as a bare list after a list of labels.
  for (const row of Array.from(dialog.querySelectorAll('[data-calc-input]'))) expect(row.querySelector('[data-figure]'), row.textContent ?? '').not.toBeNull();
});

test('a calculation marker inside the map dialog closes on its own and leaves the map dialog open', () => {
  render(<App />);
  const map = document.getElementById('diagram')!;
  fireEvent.click(within(map).getByRole('button', { name: /^cash floor:/i }));
  const node = screen.getByRole('dialog');
  expect(document.documentElement.style.overflow).toBe('hidden');
  const marker = node.querySelector<HTMLButtonElement>('[data-calc="seventy"]')!;
  marker.focus();
  fireEvent.click(marker);
  const dialog = calcDialog()!;
  expect(dialog).toBeInTheDocument();
  // Tab stays inside the calculation dialog.
  fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
  expect(dialog.contains(document.activeElement)).toBe(true);
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
  expect(calcDialog()).toBeNull();
  expect(node).toBeInTheDocument();
  expect(document.activeElement).toBe(marker);
  expect(document.documentElement.style.overflow).toBe('hidden');
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
});
