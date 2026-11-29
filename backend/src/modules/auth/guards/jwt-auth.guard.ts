import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ErrorCode } from '../../../common/constants/error-codes';
import type { RequestWithUser } from '../../../common/decorators/current-user.decorator';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';
import { ACCESS_COOKIE } from '../auth.constants';
import { TokenService } from '../token.service';

/**
 * Registered globally: every route needs a valid access token unless it is marked `@Public()`.
 * The token comes from the httpOnly cookie, or from `Authorization: Bearer` (Swagger / Postman).
 * Stateless by design: no database call per request.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = extractToken(request);
    if (!token) {
      throw new UnauthorizedException({
        code: ErrorCode.UNAUTHENTICATED,
        message: 'Please log in',
      });
    }

    try {
      request.user = await this.tokens.verifyAccessToken(token);
    } catch (error) {
      const expired = error instanceof Error && error.name === 'TokenExpiredError';
      throw new UnauthorizedException(
        expired
          ? { code: ErrorCode.TOKEN_EXPIRED, message: 'Your session has expired' }
          : { code: ErrorCode.INVALID_TOKEN, message: 'Invalid access token' },
      );
    }
    return true;
  }
}

function extractToken(request: Request): string | undefined {
  const cookies = request.cookies as Record<string, string | undefined> | undefined;
  const fromCookie = cookies?.[ACCESS_COOKIE];
  if (fromCookie) return fromCookie;

  const [scheme, value] = (request.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && value ? value : undefined;
}
