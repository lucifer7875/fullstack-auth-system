import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getCurrentUser, listUsers } from '@/features/auth/api';
import { AdminUsersContent } from '@/features/users/components/AdminUsersContent';
import { ProfileContent } from '@/features/users/components/ProfileContent';
import { useAuthStore } from '@/store/auth-store';
import { axiosError, makeUser } from '@/test-utils/axios-error';

jest.mock('@/features/auth/api');

const page = (current: number, totalPages: number) => ({
  items: [makeUser({ id: `u${current}`, name: `Person ${current}` })],
  pagination: { page: current, limit: 10, total: totalPages * 10, totalPages },
});

describe('AdminUsersContent', () => {
  beforeEach(() => jest.mocked(listUsers).mockReset());

  it('TC-FE-RBAC: a regular user sees the 403 view and no data is requested', () => {
    useAuthStore.setState({ user: makeUser({ role: 'user' }), status: 'authenticated' });

    render(<AdminUsersContent />);

    expect(screen.getByText("You don't have permission to view this page.")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
    expect(listUsers).not.toHaveBeenCalled();
  });

  it('TC-FE-RBAC: an admin sees the users and can page through them', async () => {
    useAuthStore.setState({ user: makeUser({ role: 'admin' }), status: 'authenticated' });
    jest.mocked(listUsers).mockImplementation((p) => Promise.resolve(page(p, 2)));
    render(<AdminUsersContent />);

    expect(await screen.findByText('Person 1')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Person 2')).toBeInTheDocument();
    expect(listUsers).toHaveBeenLastCalledWith(2, 10);
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('shows the 403 view when the backend refuses (role changed since login)', async () => {
    useAuthStore.setState({ user: makeUser({ role: 'admin' }), status: 'authenticated' });
    jest.mocked(listUsers).mockRejectedValue(axiosError(403, 'FORBIDDEN'));

    render(<AdminUsersContent />);

    expect(
      await screen.findByText("You don't have permission to view this page."),
    ).toBeInTheDocument();
  });

  it('tells an unverified admin to verify their email', async () => {
    useAuthStore.setState({ user: makeUser({ role: 'admin' }), status: 'authenticated' });
    jest.mocked(listUsers).mockRejectedValue(axiosError(403, 'EMAIL_NOT_VERIFIED'));

    render(<AdminUsersContent />);

    expect(
      await screen.findByText('Please verify your email to access this page.'),
    ).toBeInTheDocument();
  });

  it('shows an error with a working Retry button, and an empty state', async () => {
    useAuthStore.setState({ user: makeUser({ role: 'admin' }), status: 'authenticated' });
    jest
      .mocked(listUsers)
      .mockRejectedValueOnce(axiosError(500, 'INTERNAL_ERROR'))
      .mockResolvedValueOnce({
        items: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      });
    render(<AdminUsersContent />);

    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('No users found.')).toBeInTheDocument();
  });
});

describe('ProfileContent', () => {
  beforeEach(() => {
    jest.mocked(getCurrentUser).mockReset();
    useAuthStore.setState({ user: null, status: 'authenticated' });
  });

  it('TC-FE-PROF: shows name, email and the formatted creation date from a fresh fetch', async () => {
    jest
      .mocked(getCurrentUser)
      .mockResolvedValue(makeUser({ createdAt: '2026-11-27T10:00:00.000Z' }));

    render(<ProfileContent />);

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('27 November 2026')).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
  });

  it('offers to resend the link when the email is not verified', async () => {
    jest.mocked(getCurrentUser).mockResolvedValue(makeUser({ emailVerified: false }));

    render(<ProfileContent />);

    expect(await screen.findByRole('button', { name: 'Resend link' })).toBeInTheDocument();
  });

  it('shows a friendly error and recovers on Retry', async () => {
    jest
      .mocked(getCurrentUser)
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(makeUser());
    render(<ProfileContent />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your profile.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
  });
});
