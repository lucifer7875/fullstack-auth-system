import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { login } from '@/features/auth/api';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { useAuthStore } from '@/store/auth-store';
import { axiosError, makeUser } from '@/test-utils/axios-error';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/features/auth/api');

async function fillAndSubmit(email = 'jane@example.com', password = 'Str0ngPass') {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  return user;
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockSearch = '';
    mockReplace.mockClear();
    jest.mocked(login).mockReset();
    useAuthStore.setState({ user: null, status: 'idle' });
  });

  it('TC-FE-LOGIN-001: shows inline errors and does not call the API for invalid input', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText('Email'), 'bad-email');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('TC-FE-LOGIN-002: shows "Invalid email or password", clears and focuses the password', async () => {
    jest.mocked(login).mockRejectedValue(axiosError(401, 'INVALID_CREDENTIALS'));
    render(<LoginForm />);

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveFocus();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('TC-FE-LOGIN-003: stores the user and goes to the dashboard on success', async () => {
    const user = makeUser();
    jest.mocked(login).mockResolvedValue({ user });
    render(<LoginForm />);

    await fillAndSubmit();

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
    expect(useAuthStore.getState()).toMatchObject({ user, status: 'authenticated' });
  });

  it.each([
    ['/profile', '/profile'],
    ['https://evil.com', '/dashboard'],
    ['//evil.com', '/dashboard'],
  ])('TC-FE-LOGIN-004: ?next=%s redirects to %s', async (next, expected) => {
    mockSearch = `next=${encodeURIComponent(next)}`;
    jest.mocked(login).mockResolvedValue({ user: makeUser() });
    render(<LoginForm />);

    await fillAndSubmit();

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(expected));
  });

  it('TC-FE-LOGIN-005: disables the button while submitting and does not double submit', async () => {
    jest.mocked(login).mockReturnValue(new Promise(() => undefined));
    render(<LoginForm />);

    const user = await fillAndSubmit();
    const button = await screen.findByRole('button', { name: 'Logging in…' });
    await user.click(button);

    expect(button).toBeDisabled();
    expect(login).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['registered=1', 'Account created. Please log in.'],
    ['expired=1', 'Your session has expired. Please log in again.'],
    ['reset=1', 'Password updated. Please log in.'],
  ])('TC-FE-LOGIN-006: ?%s shows its notice', (query, text) => {
    mockSearch = query;

    render(<LoginForm />);

    expect(screen.getByRole('status')).toHaveTextContent(text);
  });

  it('TC-FE-RATE: a 429 shows the rate-limit message (not "Invalid email") and disables submit', async () => {
    jest
      .mocked(login)
      .mockRejectedValue(
        axiosError(429, 'TOO_MANY_REQUESTS', { headers: { 'retry-after': '900' } }),
      );
    render(<LoginForm />);

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many failed attempts. Please try again in 15 minutes.',
    );
    expect(screen.getByRole('button', { name: /Try again in/ })).toBeDisabled();
  });

  it('shows a generic message for server errors', async () => {
    jest.mocked(login).mockRejectedValue(axiosError(500, 'INTERNAL_ERROR'));
    render(<LoginForm />);

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    );
  });
});
