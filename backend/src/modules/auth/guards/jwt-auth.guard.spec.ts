import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../common/constants/user-role';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { TokenService } from '../token.service';

function contextFor(request: object, isPublic = false): ExecutionContext {
  return {
    getHandler: () => ({ isPublic }),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  const verify = jest.fn();
  const reflector = { getAllAndOverride: jest.fn() } as unknown as Reflector;
  const guard = new JwtAuthGuard(reflector, {
    verifyAccessToken: verify,
  } as unknown as TokenService);

  beforeEach(() => {
    jest.clearAllMocks();
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
  });

  it('should let @Public() routes through without a token', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(true);

    await expect(guard.canActivate(contextFor({ headers: {} }))).resolves.toBe(true);
    expect(verify).not.toHaveBeenCalled();
  });

  it('should answer UNAUTHENTICATED when there is no token at all', async () => {
    await expect(guard.canActivate(contextFor({ headers: {}, cookies: {} }))).rejects.toMatchObject(
      {
        response: { code: 'UNAUTHENTICATED' },
      },
    );
  });

  it('should read the token from the cookie and attach the user', async () => {
    verify.mockResolvedValue({ id: 'u1', role: UserRole.USER });
    const request: Record<string, unknown> = { headers: {}, cookies: { access_token: 'jwt' } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);

    expect(verify).toHaveBeenCalledWith('jwt');
    expect(request.user).toEqual({ id: 'u1', role: UserRole.USER });
  });

  it('should accept a Bearer header as a fallback', async () => {
    verify.mockResolvedValue({ id: 'u1', role: UserRole.USER });

    await guard.canActivate(contextFor({ headers: { authorization: 'Bearer abc' }, cookies: {} }));

    expect(verify).toHaveBeenCalledWith('abc');
  });

  it('should answer TOKEN_EXPIRED for an expired token', async () => {
    verify.mockRejectedValue(
      Object.assign(new Error('jwt expired'), { name: 'TokenExpiredError' }),
    );

    await expect(
      guard.canActivate(contextFor({ headers: {}, cookies: { access_token: 'jwt' } })),
    ).rejects.toMatchObject({ response: { code: 'TOKEN_EXPIRED' } });
  });

  it('should answer INVALID_TOKEN for a tampered token', async () => {
    verify.mockRejectedValue(new Error('invalid signature'));

    const attempt = guard.canActivate(
      contextFor({ headers: {}, cookies: { access_token: 'jwt' } }),
    );

    await expect(attempt).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(attempt).rejects.toMatchObject({ response: { code: 'INVALID_TOKEN' } });
  });
});
