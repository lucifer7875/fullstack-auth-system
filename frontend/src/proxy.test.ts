/** @jest-environment node */
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

const request = (path: string, withSession = false) =>
  new NextRequest(`http://localhost:3000${path}`, {
    headers: withSession ? { cookie: 'has_session=1' } : {},
  });

describe('proxy', () => {
  it.each(['/profile', '/dashboard', '/admin/users'])(
    'TC-FE-ROUTE-001: redirects anonymous visitors from %s to login, remembering the path',
    (path) => {
      const response = proxy(request(path));

      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toBe(
        `http://localhost:3000/login?next=${encodeURIComponent(path)}`,
      );
    },
  );

  it('keeps the query string in the remembered path', () => {
    const response = proxy(request('/admin/users?page=2'));

    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/login?next=%2Fadmin%2Fusers%3Fpage%3D2',
    );
  });

  it('TC-FE-ROUTE-002: lets a request with a session cookie through', () => {
    const response = proxy(request('/profile', true));

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it.each(['/login', '/register'])(
    'TC-FE-ROUTE-003: sends a logged-in visitor from %s to the dashboard',
    (path) => {
      const response = proxy(request(path, true));

      expect(response.headers.get('location')).toBe('http://localhost:3000/dashboard');
    },
  );

  it('lets anonymous visitors see the login and register pages', () => {
    expect(proxy(request('/login')).headers.get('location')).toBeNull();
    expect(proxy(request('/register')).headers.get('location')).toBeNull();
  });
});
