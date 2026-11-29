import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { apiClient } from '@/lib/api-client';
import { navigateTo } from '@/lib/navigation';
import { useAuthStore } from '@/store/auth-store';
import { axiosError, makeUser } from '@/test-utils/axios-error';

jest.mock('@/lib/navigation', () => ({ navigateTo: jest.fn() }));

type Handler = (config: InternalAxiosRequestConfig, call: number) => Promise<AxiosResponse>;

const ok = (config: InternalAxiosRequestConfig, data: unknown): Promise<AxiosResponse> =>
  Promise.resolve({ status: 200, statusText: 'OK', headers: {}, config, data });

/** Replaces the network with a scripted backend and records every request path. */
function stubBackend(handler: Handler) {
  const calls: string[] = [];
  apiClient.defaults.adapter = (config) => {
    calls.push(config.url ?? '');
    return handler(config, calls.filter((url) => url === config.url).length);
  };
  return calls;
}

const refreshOk = (config: InternalAxiosRequestConfig) =>
  ok(config, { success: true, message: 'Token refreshed', data: { user: makeUser() } });

describe('apiClient', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    useAuthStore.setState({ user: null, status: 'idle' });
    jest.mocked(navigateTo).mockClear();
  });

  afterAll(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('targets the same-origin /api proxy and sends cookies with every request', () => {
    expect(apiClient.defaults.baseURL).toBe('/api');
    expect(apiClient.defaults.withCredentials).toBe(true);
    expect(apiClient.defaults.timeout).toBeGreaterThan(0);
  });

  it.each(['TOKEN_EXPIRED', 'UNAUTHENTICATED'])(
    'TC-FE-REF-001/002: a 401 %s is refreshed once and the request retried',
    async (code) => {
      const calls = stubBackend((config, call) => {
        if (config.url === '/auth/refresh') return refreshOk(config);
        if (call === 1) return Promise.reject(axiosError(401, code, { config }));
        return ok(config, { data: 'profile' });
      });

      const response = await apiClient.get('/users/me');

      expect(response.data).toEqual({ data: 'profile' });
      expect(calls).toEqual(['/users/me', '/auth/refresh', '/users/me']);
      expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated' });
    },
  );

  it('TC-FE-REF-003: parallel 401s share exactly one refresh call', async () => {
    let refreshed = false;
    const calls = stubBackend(async (config) => {
      if (config.url === '/auth/refresh') {
        await new Promise((resolve) => setTimeout(resolve, 20));
        refreshed = true;
        return refreshOk(config);
      }
      if (!refreshed) throw axiosError(401, 'TOKEN_EXPIRED', { config });
      return ok(config, { path: config.url });
    });

    const results = await Promise.all([
      apiClient.get('/a'),
      apiClient.get('/b'),
      apiClient.get('/c'),
    ]);

    expect(results.map((result) => result.data)).toEqual([
      { path: '/a' },
      { path: '/b' },
      { path: '/c' },
    ]);
    expect(calls.filter((url) => url === '/auth/refresh')).toHaveLength(1);
  });

  it('TC-FE-REF-004: a failed refresh clears the session and sends the user to log in', async () => {
    useAuthStore.setState({ user: makeUser(), status: 'authenticated' });
    stubBackend((config) =>
      Promise.reject(
        axiosError(
          401,
          config.url === '/auth/refresh' ? 'INVALID_REFRESH_TOKEN' : 'TOKEN_EXPIRED',
          { config },
        ),
      ),
    );

    await expect(apiClient.get('/users/me')).rejects.toMatchObject({ response: { status: 401 } });

    expect(useAuthStore.getState()).toMatchObject({ user: null, status: 'unauthenticated' });
    expect(navigateTo).toHaveBeenCalledWith('/login?expired=1&next=%2F');
  });

  it('TC-FE-REF-005: never loops — a retried request that 401s again is not refreshed twice', async () => {
    const calls = stubBackend((config) =>
      config.url === '/auth/refresh'
        ? refreshOk(config)
        : Promise.reject(axiosError(401, 'TOKEN_EXPIRED', { config })),
    );

    await expect(apiClient.get('/users/me')).rejects.toBeDefined();

    expect(calls.filter((url) => url === '/auth/refresh')).toHaveLength(1);
    expect(calls.filter((url) => url === '/users/me')).toHaveLength(2);
  });

  it.each(['/auth/login', '/auth/register', '/auth/logout'])(
    'TC-FE-REF-006: %s is never auto-refreshed',
    async (path) => {
      const calls = stubBackend((config) =>
        Promise.reject(axiosError(401, 'INVALID_CREDENTIALS', { config })),
      );

      await expect(apiClient.post(path)).rejects.toMatchObject({ response: { status: 401 } });

      expect(calls).toEqual([path]);
    },
  );

  it.each([
    [422, 'VALIDATION_ERROR'],
    [500, 'INTERNAL_ERROR'],
    [429, 'TOO_MANY_REQUESTS'],
  ])('TC-FE-REF-007: a %i error passes through untouched, with no retry', async (status, code) => {
    const calls = stubBackend((config) => Promise.reject(axiosError(status, code, { config })));

    await expect(apiClient.post('/auth/forgot-password')).rejects.toMatchObject({
      response: { status },
    });

    expect(calls).toEqual(['/auth/forgot-password']);
    expect(navigateTo).not.toHaveBeenCalled();
  });

  it('logs out without a refresh attempt when the token is tampered with (INVALID_TOKEN)', async () => {
    const calls = stubBackend((config) =>
      Promise.reject(axiosError(401, 'INVALID_TOKEN', { config })),
    );

    await expect(apiClient.get('/users/me')).rejects.toBeDefined();

    expect(calls).toEqual(['/users/me']);
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(navigateTo).toHaveBeenCalledWith('/login?next=%2F');
  });
});
