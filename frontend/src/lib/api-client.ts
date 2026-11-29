import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { navigateTo } from '@/lib/navigation';
import { parseApiError } from '@/lib/errors';
import type { ApiSuccess, PublicUser } from '@/types/api';

/**
 * The one Axios instance every API call goes through.
 *
 * `/api` is same-origin: next.config.ts proxies it to the backend, so the backend's httpOnly
 * auth cookies are first-party and the browser attaches them automatically. This client is
 * for use in the browser only; tokens are never visible to (or stored by) client code.
 */
export const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

/** What the client needs from the auth store; the store registers itself (avoids an import cycle). */
export interface SessionHooks {
  onRefreshed: (user: PublicUser) => void;
  onSessionLost: () => void;
}

let hooks: SessionHooks = { onRefreshed: () => undefined, onSessionLost: () => undefined };

export function registerSessionHooks(next: SessionHooks): void {
  hooks = next;
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

/** Requests that must never trigger a refresh (they are part of the auth flow itself). */
const NO_REFRESH_PATHS = ['/auth/refresh', '/auth/login', '/auth/logout', '/auth/register'];
/** A 401 with one of these codes means "the access token is gone or expired": try to refresh. */
const REFRESHABLE_CODES = new Set(['TOKEN_EXPIRED', 'UNAUTHENTICATED']);

let refreshInFlight: Promise<void> | null = null;

/** Single-flight: parallel 401s share one refresh call, so token rotation is never raced. */
function refreshSession(): Promise<void> {
  refreshInFlight ??= apiClient
    .post<ApiSuccess<{ user: PublicUser }>>('/auth/refresh')
    .then((response) => hooks.onRefreshed(response.data.data.user))
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

function endSession(expired: boolean): void {
  hooks.onSessionLost();
  const { pathname, search } = window.location;
  if (pathname === '/login') return;
  const next = encodeURIComponent(`${pathname}${search}`);
  navigateTo(`/login?${expired ? 'expired=1&' : ''}next=${next}`);
}

async function handleUnauthorized(error: AxiosError): Promise<unknown> {
  const config = error.config as RetryableConfig | undefined;
  const { code } = parseApiError(error);
  const url = config?.url ?? '';

  if (!config || NO_REFRESH_PATHS.some((path) => url.startsWith(path))) throw error;

  if (code === 'INVALID_TOKEN') {
    endSession(false);
    throw error;
  }
  if (!code || !REFRESHABLE_CODES.has(code) || config._retry) throw error;

  config._retry = true;
  try {
    await refreshSession();
  } catch {
    endSession(true);
    throw error;
  }
  return apiClient.request(config);
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Only 401 is handled here; 429 and everything else pass through untouched (no auto-retry).
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return handleUnauthorized(error);
    }
    return Promise.reject(error as Error);
  },
);
