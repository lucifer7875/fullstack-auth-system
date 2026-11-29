import { safeNextPath } from '@/lib/safe-redirect';

describe('safeNextPath', () => {
  it('keeps same-origin paths, including query strings', () => {
    expect(safeNextPath('/profile')).toBe('/profile');
    expect(safeNextPath('/admin/users?page=2')).toBe('/admin/users?page=2');
  });

  it.each([
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    'javascript:alert(1)',
    'profile',
    '/ok\nSet-Cookie: x=1',
  ])('TC-FE-LOGIN-004: rejects %j and falls back to the dashboard', (value) => {
    expect(safeNextPath(value)).toBe('/dashboard');
  });

  it('falls back when there is no value', () => {
    expect(safeNextPath(null)).toBe('/dashboard');
    expect(safeNextPath(undefined)).toBe('/dashboard');
  });
});
