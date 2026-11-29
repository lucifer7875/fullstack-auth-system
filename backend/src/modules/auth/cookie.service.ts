import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import type { EnvironmentVariables } from '../../config/env.validation';
import { daysToMs, durationToMs } from '../../common/utils/duration.util';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_COOKIE_PATH,
  SESSION_COOKIE,
} from './auth.constants';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/** The only place that knows cookie names, paths and flags, so set and clear always match. */
@Injectable()
export class CookieService {
  constructor(private readonly config: ConfigService<EnvironmentVariables, true>) {}

  setAuthCookies(res: Response, tokens: AuthTokens): void {
    const accessMs = durationToMs(this.config.get('JWT_ACCESS_EXPIRES_IN', { infer: true }));
    const refreshMs = daysToMs(this.config.get('REFRESH_TOKEN_EXPIRES_DAYS', { infer: true }));

    res.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...this.base('lax', '/'),
      maxAge: accessMs,
    });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...this.base('strict', REFRESH_COOKIE_PATH),
      maxAge: refreshMs,
    });
    // Carries no secret: it only lets the web app's proxy do an optimistic "has a session?" check.
    res.cookie(SESSION_COOKIE, '1', { ...this.base('lax', '/'), maxAge: refreshMs });
  }

  clearAuthCookies(res: Response): void {
    res.clearCookie(ACCESS_COOKIE, this.base('lax', '/'));
    res.clearCookie(REFRESH_COOKIE, this.base('strict', REFRESH_COOKIE_PATH));
    res.clearCookie(SESSION_COOKIE, this.base('lax', '/'));
  }

  private base(sameSite: 'lax' | 'strict', path: string): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE', { infer: true }),
      sameSite,
      path,
    };
  }
}
