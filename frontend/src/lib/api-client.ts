import axios from 'axios';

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
