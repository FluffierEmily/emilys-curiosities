import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import type { Project } from '../projects';

const projects: Project[] = [
  {
    slug: 'newer-thing',
    title: 'Newer thing',
    description: 'The newer one.',
    tags: ['react'],
    created: '2026-11-01',
    card: 'polaroid',
  },
  {
    slug: 'older-thing',
    title: 'Older thing',
    description: 'The older one.',
    tags: [],
    created: '2026-01-15',
    card: 'postcard',
  },
];

const STORAGE_KEY = 'curiosities:home:v1';

function cardFor(title: string) {
  const link = screen.getByRole('link', { name: new RegExp(title) });
  return { link, item: link.closest('li')! };
}

test('renders the site heading', () => {
  render(<App projects={[]} />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Emily's Curiosities");
});

test('shows an empty state when there are no projects', () => {
  render(<App projects={[]} />);
  expect(screen.getByText(/no projects yet/i)).toBeInTheDocument();
});

test('links each project card to its folder path', () => {
  render(<App projects={projects} />);
  const links = within(screen.getByRole('list', { name: 'Projects' })).getAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/newer-thing', '/older-thing']);
  expect(links[0]).toHaveTextContent('Newer thing');
  expect(links[0]).toHaveTextContent('react');
});

test('draws each card in the style its metadata asks for', () => {
  render(<App projects={projects} />);
  expect(cardFor('Newer thing').link).not.toHaveTextContent('Greetings from');
  expect(cardFor('Older thing').link).toHaveTextContent('Greetings from');
  expect(cardFor('Older thing').link).toHaveTextContent('The older one.');
});

test('switches between board and list views and remembers the choice', () => {
  const { unmount } = render(<App projects={projects} />);
  expect(screen.getByTestId('board')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'List view' }));
  expect(screen.queryByTestId('board')).not.toBeInTheDocument();
  expect(screen.getAllByRole('link')).toHaveLength(2);

  unmount();
  render(<App projects={projects} />);
  expect(screen.queryByTestId('board')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Board view' }));
  expect(screen.getByTestId('board')).toBeInTheDocument();
});

test('arrow keys nudge a card, the position is saved, and tidy up resets it', () => {
  render(<App projects={projects} />);
  const { link, item } = cardFor('Newer thing');
  const before = item.style.transform;

  fireEvent.keyDown(link, { key: 'ArrowRight' });
  const after = item.style.transform;
  expect(after).not.toBe(before);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).positions).toHaveProperty('project:newer-thing');

  fireEvent.click(screen.getByRole('button', { name: 'Tidy up' }));
  expect(item.style.transform).toBe(before);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).positions).toEqual({});
});

test('dragging a card moves it without following its link', () => {
  render(<App projects={projects} />);
  const board = screen.getByTestId('board');
  const { link, item } = cardFor('Older thing');
  const before = item.style.transform;

  fireEvent.pointerDown(link, { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
  fireEvent.pointerMove(board, { pointerId: 1, clientX: 160, clientY: 130 });
  fireEvent.pointerUp(board, { pointerId: 1, clientX: 160, clientY: 130 });
  expect(item.style.transform).not.toBe(before);

  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  link.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
});

test('a plain click on a card is left alone', () => {
  render(<App projects={projects} />);
  const { link } = cardFor('Older thing');

  fireEvent.pointerDown(link, { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
  fireEvent.pointerUp(link, { pointerId: 1, clientX: 101, clientY: 100 });
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  link.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(false);
});
