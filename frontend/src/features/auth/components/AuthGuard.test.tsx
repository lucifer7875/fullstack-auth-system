import { render, screen } from '@testing-library/react';
import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { useAuthStore } from '@/store/auth-store';
import { makeUser } from '@/test-utils/axios-error';

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/profile',
}));

function setStore(state: Partial<ReturnType<typeof useAuthStore.getState>>) {
  useAuthStore.setState({ user: null, status: 'idle', bootstrap: jest.fn(), ...state });
}

describe('AuthGuard', () => {
  beforeEach(() => mockReplace.mockClear());

  it('TC-FE-ROUTE-004: redirects to login and renders nothing protected when unauthenticated', () => {
    setStore({ status: 'unauthenticated' });

    render(
      <AuthGuard>
        <p>secret</p>
      </AuthGuard>,
    );

    expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Fprofile');
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('TC-FE-ROUTE-005: shows a spinner, not the page, while the session is being checked', () => {
    const bootstrap = jest.fn();
    setStore({ status: 'idle', bootstrap });

    render(
      <AuthGuard>
        <p>secret</p>
      </AuthGuard>,
    );

    expect(bootstrap).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Checking your session…');
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('TC-FE-ROUTE-006: renders children when authenticated, without bootstrapping again', () => {
    const bootstrap = jest.fn();
    setStore({ status: 'authenticated', user: makeUser(), bootstrap });

    render(
      <AuthGuard>
        <p>secret</p>
      </AuthGuard>,
    );

    expect(screen.getByText('secret')).toBeInTheDocument();
    expect(bootstrap).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
