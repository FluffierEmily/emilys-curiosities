import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders the project heading and a link home', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Macroeconomics');
  expect(screen.getByRole('link', { name: /all curiosities/i })).toHaveAttribute('href', '/');
});
