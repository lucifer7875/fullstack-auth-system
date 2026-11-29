import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
  type RawAxiosResponseHeaders,
} from 'axios';
import type { ApiErrorDetail, PublicUser } from '@/types/api';

interface Extra {
  details?: ApiErrorDetail[];
  headers?: RawAxiosResponseHeaders;
  config?: InternalAxiosRequestConfig;
}

/** Builds the error Axios rejects with for an API error response (test helper). */
export function axiosError(status: number, code: string, extra: Extra = {}): AxiosError {
  const config = extra.config ?? ({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig);
  const response = {
    status,
    statusText: '',
    headers: extra.headers ?? {},
    config,
    data: { success: false, error: { code, message: 'server message', details: extra.details } },
  } as AxiosResponse;
  return new AxiosError('Request failed', String(status), config, null, response);
}

export const makeUser = (overrides: Partial<PublicUser> = {}): PublicUser => ({
  id: 'user-1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'user',
  emailVerified: true,
  createdAt: '2026-11-27T10:00:00.000Z',
  ...overrides,
});
