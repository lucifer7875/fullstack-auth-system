import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { getCurrentUser, resendVerification, verifyEmail } from '@/features/auth/api';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { VerifyEmailStatus } from '@/features/auth/components/VerifyEmailStatus';
import { VerifyEmailBanner } from '@/components/layout/VerifyEmailBanner';
import { useAuthStore } from '@/store/auth-store';
import { axiosError, makeUser } from '@/test-utils/axios-error';

let mockSearch = 'token=tok';
jest.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(mockSearch) }));
jest.mock('@/features/auth/api');

describe('VerifyEmailStatus', () => {
  beforeEach(() => {
    mockSearch = 'token=tok';
    jest.mocked(verifyEmail).mockReset();
    jest.mocked(getCurrentUser).mockReset();
    useAuthStore.setState({ user: null, status: 'unauthenticated' });
  });

  it('TC-FE-VER: verifies exactly once, even under React strict mode', async () => {
    jest.mocked(verifyEmail).mockResolvedValue(null);

    await act(async () => {
      render(
        <StrictMode>
          <VerifyEmailStatus />
        </StrictMode>,
      );
    });

    expect(await screen.findByText('Email verified!')).toBeInTheDocument();
    expect(verifyEmail).toHaveBeenCalledTimes(1);
    expect(verifyEmail).toHaveBeenCalledWith('tok');
  });

  it('refreshes the store when the visitor is already logged in, so the banner goes away', async () => {
    jest.mocked(verifyEmail).mockResolvedValue(null);
    jest.mocked(getCurrentUser).mockResolvedValue(makeUser({ emailVerified: true }));
    useAuthStore.setState({ user: makeUser({ emailVerified: false }), status: 'authenticated' });

    render(<VerifyEmailStatus />);

    await screen.findByText('Email verified!');
    expect(useAuthStore.getState().user?.emailVerified).toBe(true);
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toBeInTheDocument();
  });

  it('shows a friendly error for an expired or used link', async () => {
    jest.mocked(verifyEmail).mockRejectedValue(axiosError(400, 'INVALID_OR_EXPIRED_TOKEN'));

    render(<VerifyEmailStatus />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This link is invalid or has expired.',
    );
  });

  it('does not call the API when the token is missing', () => {
    mockSearch = '';

    render(<VerifyEmailStatus />);

    expect(screen.getByRole('alert')).toHaveTextContent('This link is invalid or has expired.');
    expect(verifyEmail).not.toHaveBeenCalled();
  });
});

describe('ResendVerification', () => {
  beforeEach(() => jest.mocked(resendVerification).mockReset());

  it('confirms when the link was sent', async () => {
    jest.mocked(resendVerification).mockResolvedValue(null);
    render(<ResendVerification />);

    await userEvent.click(screen.getByRole('button', { name: 'Resend link' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Verification link sent');
  });

  it('TC-FE-RATE: shows the rate-limit message on 429 and does not retry', async () => {
    jest.mocked(resendVerification).mockRejectedValue(axiosError(429, 'TOO_MANY_REQUESTS'));
    render(<ResendVerification />);

    await userEvent.click(screen.getByRole('button', { name: 'Resend link' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts');
    expect(resendVerification).toHaveBeenCalledTimes(1);
  });
});

describe('VerifyEmailBanner', () => {
  it('shows only for unverified users', () => {
    useAuthStore.setState({ user: makeUser({ emailVerified: true }), status: 'authenticated' });
    const { rerender } = render(<VerifyEmailBanner />);
    expect(screen.queryByText(/Please verify your email/)).not.toBeInTheDocument();

    act(() => useAuthStore.setState({ user: makeUser({ emailVerified: false }) }));
    rerender(<VerifyEmailBanner />);

    expect(screen.getByText(/Please verify your email/)).toBeInTheDocument();
  });
});
