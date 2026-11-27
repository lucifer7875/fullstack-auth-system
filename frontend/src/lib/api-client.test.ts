import { apiClient } from '@/lib/api-client';

describe('apiClient', () => {
  it('targets the same-origin /api proxy rather than the backend directly', () => {
    expect(apiClient.defaults.baseURL).toBe('/api');
  });

  it('sends cookies with every request so the httpOnly auth cookies reach the backend', () => {
    expect(apiClient.defaults.withCredentials).toBe(true);
  });

  it('gives up on hanging requests', () => {
    expect(apiClient.defaults.timeout).toBeGreaterThan(0);
  });
});
