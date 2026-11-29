import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { logout } from '@/features/auth/api';
import { NavBar } from '@/components/layout/NavBar';
import { useAuthStore } from '@/store/auth-store';
import { makeUser } from '@/test-utils/axios-error';

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/features/auth/api');

describe('NavBar', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    jest.mocked(logout).mockReset();
    useAuthStore.setState({ user: makeUser(), status: 'authenticated' });
  });

  it('logs out: calls the API, clears the store and goes to /login', async () => {
    jest.mocked(logout).mockResolvedValue(null);
    render(<NavBar />);

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState()).toMatchObject({ user: null, status: 'unauthenticated' });
  });

  it('still ends the session when the logout request fails', async () => {
    jest.mocked(logout).mockRejectedValue(new Error('Network Error'));
    render(<NavBar />);

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-FE-RBAC: shows the Admin link only to admins', () => {
    const { unmount } = render(<NavBar />);
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    unmount();

    useAuthStore.setState({ user: makeUser({ role: 'admin' }) });
    render(<NavBar />);

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin/users');
  });
});
