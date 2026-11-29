import { getCurrentUser } from '@/features/auth/api';
import { makeUser } from '@/test-utils/axios-error';
import { useAuthStore } from '@/store/auth-store';

jest.mock('@/features/auth/api');

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, status: 'idle' });
    jest.mocked(getCurrentUser).mockReset();
  });

  it('TC-FE-STATE: starts idle with no user', () => {
    expect(useAuthStore.getState()).toMatchObject({ user: null, status: 'idle' });
  });

  it('setUser authenticates and clear resets to unauthenticated', () => {
    const user = makeUser();

    useAuthStore.getState().setUser(user);
    expect(useAuthStore.getState()).toMatchObject({ user, status: 'authenticated' });

    useAuthStore.getState().clear();
    expect(useAuthStore.getState()).toMatchObject({ user: null, status: 'unauthenticated' });
  });

  it('bootstrap loads the session once, even when called concurrently', async () => {
    jest.mocked(getCurrentUser).mockResolvedValue(makeUser());

    await Promise.all([useAuthStore.getState().bootstrap(), useAuthStore.getState().bootstrap()]);

    expect(getCurrentUser).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('bootstrap does nothing when already authenticated', async () => {
    useAuthStore.getState().setUser(makeUser());

    await useAuthStore.getState().bootstrap();

    expect(getCurrentUser).not.toHaveBeenCalled();
  });

  it('bootstrap marks the session unauthenticated when /users/me fails', async () => {
    jest.mocked(getCurrentUser).mockRejectedValue(new Error('401'));

    await useAuthStore.getState().bootstrap();

    expect(useAuthStore.getState()).toMatchObject({ user: null, status: 'unauthenticated' });
  });

  it('never writes anything to web storage', async () => {
    jest.mocked(getCurrentUser).mockResolvedValue(makeUser());

    await useAuthStore.getState().bootstrap();

    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
