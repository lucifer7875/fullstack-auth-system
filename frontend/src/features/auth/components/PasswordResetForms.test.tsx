import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { forgotPassword, resetPassword } from '@/features/auth/api';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';
import { axiosError } from '@/test-utils/axios-error';

const mockReplace = jest.fn();
let mockSearch = '';
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/features/auth/api');

describe('ForgotPasswordForm', () => {
  beforeEach(() => jest.mocked(forgotPassword).mockReset());

  it('TC-FE-RST: shows the same neutral message after a successful request', async () => {
    jest.mocked(forgotPassword).mockResolvedValue(null);
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'If that email is registered, a reset link has been sent.',
    );
    expect(forgotPassword).toHaveBeenCalledWith('jane@example.com');
  });

  it('rejects an invalid email without calling the API', async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText('Email'), 'nope');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it('TC-FE-RATE: shows the rate-limit message on 429', async () => {
    jest.mocked(forgotPassword).mockRejectedValue(axiosError(429, 'TOO_MANY_REQUESTS'));
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts');
  });
});

describe('ResetPasswordForm', () => {
  beforeEach(() => {
    mockSearch = 'token=abc123';
    mockReplace.mockClear();
    jest.mocked(resetPassword).mockReset();
  });

  async function submit(password = 'NewStr0ngPass') {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('New password'), password);
    await user.type(screen.getByLabelText('Confirm password'), password);
    await user.click(screen.getByRole('button', { name: 'Update password' }));
  }

  it('shows the invalid-link view when the token is missing', () => {
    mockSearch = '';

    render(<ResetPasswordForm />);

    expect(screen.getByRole('alert')).toHaveTextContent('This link is invalid or has expired.');
    expect(screen.getByRole('link', { name: /new reset link/ })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });

  it('sends the URL token with the new password and redirects to login', async () => {
    jest.mocked(resetPassword).mockResolvedValue(null);
    render(<ResetPasswordForm />);

    await submit();

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?reset=1'));
    expect(resetPassword).toHaveBeenCalledWith('abc123', 'NewStr0ngPass');
  });

  it('shows the invalid-link view when the API rejects the token', async () => {
    jest.mocked(resetPassword).mockRejectedValue(axiosError(400, 'INVALID_OR_EXPIRED_TOKEN'));
    render(<ResetPasswordForm />);

    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This link is invalid or has expired.',
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('applies the registration password rules before calling the API', async () => {
    render(<ResetPasswordForm />);

    await submit('weak');

    expect(await screen.findByText(/Password must be 8\+ characters/)).toBeInTheDocument();
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
