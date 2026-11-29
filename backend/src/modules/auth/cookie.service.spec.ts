import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { CookieService } from './cookie.service';

describe('CookieService', () => {
  const values: Record<string, unknown> = {
    JWT_ACCESS_EXPIRES_IN: '15m',
    REFRESH_TOKEN_EXPIRES_DAYS: 7,
    COOKIE_SECURE: true,
  };
  const service = new CookieService({
    get: (key: string) => values[key],
  } as unknown as ConfigService<never, true>);
  const res = { cookie: jest.fn(), clearCookie: jest.fn() };

  beforeEach(() => jest.clearAllMocks());

  it('should set three httpOnly cookies with the documented scope and lifetime', () => {
    service.setAuthCookies(res as unknown as Response, { accessToken: 'a', refreshToken: 'r' });

    expect(res.cookie).toHaveBeenCalledWith('access_token', 'a', {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 900_000,
    });
    expect(res.cookie).toHaveBeenCalledWith('refresh_token', 'r', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: 604_800_000,
    });
    expect(res.cookie).toHaveBeenCalledWith(
      'has_session',
      '1',
      expect.objectContaining({ path: '/' }),
    );
  });

  it('should clear with the same path and flags they were set with', () => {
    service.clearAuthCookies(res as unknown as Response);

    expect(res.clearCookie).toHaveBeenCalledWith('refresh_token', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/api/auth',
    });
    expect(res.clearCookie).toHaveBeenCalledTimes(3);
  });
});
