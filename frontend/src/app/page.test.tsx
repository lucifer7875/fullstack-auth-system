import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';

// Smoke test: proves the Jest + jsdom + React Testing Library toolchain is wired correctly.
describe('HomePage', () => {
  it('renders the application heading', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Auth System' })).toBeInTheDocument();
  });
});
