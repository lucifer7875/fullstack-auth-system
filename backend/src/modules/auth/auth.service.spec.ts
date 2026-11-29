import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { UserRole } from '../../common/constants/user-role';
import { hashPassword } from '../../common/utils/password.util';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AccountTokensService } from './account-tokens.service';
import { AuthService } from './auth.service';
import { LoginAttemptsService } from './login-attempts.service';
import { TokenService } from './token.service';

const meta = { userAgent: 'jest', ipAddress: '127.0.0.1' };

describe('AuthService', () => {
  let service: AuthService;
  let storedHash: string;
  const users = {
    create: jest.fn(),
    findByEmailWithPassword: jest.fn(),
    findById: jest.fn(),
  };
  const tokens = {
    signAccessToken: jest.fn(),
    issueRefreshToken: jest.fn(),
    rotateRefreshToken: jest.fn(),
    revokeRefreshToken: jest.fn(),
  };

  const accountTokens = { sendVerification: jest.fn() };
  const attempts = { assertAllowed: jest.fn(), recordFailure: jest.fn(), reset: jest.fn() };

  beforeAll(async () => {
    storedHash = await hashPassword('Str0ng!Pass', 4);
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    attempts.assertAllowed.mockReset();
    accountTokens.sendVerification.mockReset();
    tokens.signAccessToken.mockResolvedValue('access.jwt');
    tokens.issueRefreshToken.mockResolvedValue({ token: 'raw-refresh', record: {} });
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: TokenService, useValue: tokens },
        { provide: AccountTokensService, useValue: accountTokens },
        { provide: LoginAttemptsService, useValue: attempts },
        { provide: ConfigService, useValue: { get: () => 4 } },
      ],
    }).compile();
    await moduleRef.init();
    service = moduleRef.get(AuthService);
  });

  const user = (): User =>
    ({ id: 'u1', role: UserRole.USER, passwordHash: storedHash, name: 'Jane' }) as User;

  describe('register', () => {
    it('should store a bcrypt hash, never the plain password', async () => {
      users.create.mockImplementation((input: object) => Promise.resolve(input));

      await service.register({ name: 'Jane', email: 'jane@example.com', password: 'Str0ng!Pass' });

      const [[input]] = users.create.mock.calls as [[{ passwordHash: string }]];
      expect(input.passwordHash).toMatch(/^\$2b\$04\$/);
      expect(JSON.stringify(input)).not.toContain('Str0ng!Pass');
    });
  });

  describe('register › verification email', () => {
    const dto = { name: 'Jane', email: 'jane@example.com', password: 'Str0ng!Pass' };

    it('should start email verification for the new user', async () => {
      users.create.mockResolvedValue({ id: 'u1', email: dto.email });

      await service.register(dto);

      expect(accountTokens.sendVerification).toHaveBeenCalledWith({ id: 'u1', email: dto.email });
    });

    it('should still succeed when the verification token cannot be created', async () => {
      users.create.mockResolvedValue({ id: 'u1', email: dto.email });
      accountTokens.sendVerification.mockRejectedValue(new Error('db down'));

      await expect(service.register(dto)).resolves.toMatchObject({ id: 'u1' });
    });
  });

  describe('login', () => {
    it('should refuse before touching the database when the client is locked out', async () => {
      attempts.assertAllowed.mockImplementation(() => {
        throw new Error('locked');
      });

      await expect(service.login({ email: 'a@b.co', password: 'x' }, meta)).rejects.toThrow(
        'locked',
      );
      expect(users.findByEmailWithPassword).not.toHaveBeenCalled();
    });

    it('should count a failure for a wrong password and reset the counter on success', async () => {
      users.findByEmailWithPassword.mockResolvedValue(user());

      await service
        .login({ email: 'jane@example.com', password: 'Str0ng!Pass' }, meta)
        .catch(() => 0);
      expect(attempts.reset).toHaveBeenCalledWith('127.0.0.1', 'jane@example.com');

      await service.login({ email: 'jane@example.com', password: 'nope' }, meta).catch(() => 0);
      expect(attempts.recordFailure).toHaveBeenCalledWith('127.0.0.1', 'jane@example.com');
    });

    it('should return the user and both tokens when the credentials are right', async () => {
      users.findByEmailWithPassword.mockResolvedValue(user());

      const session = await service.login(
        { email: 'jane@example.com', password: 'Str0ng!Pass' },
        meta,
      );

      expect(session).toMatchObject({ accessToken: 'access.jwt', refreshToken: 'raw-refresh' });
      expect(tokens.issueRefreshToken).toHaveBeenCalledWith('u1', meta);
    });

    it('should answer identically for a wrong password and an unknown email', async () => {
      users.findByEmailWithPassword.mockResolvedValueOnce(user());
      const wrongPassword = service.login({ email: 'jane@example.com', password: 'nope' }, meta);
      users.findByEmailWithPassword.mockResolvedValueOnce(null);
      const unknownEmail = service.login(
        { email: 'who@example.com', password: 'Str0ng!Pass' },
        meta,
      );

      const [a, b] = await Promise.all([
        wrongPassword.catch((e: UnauthorizedException) => e),
        unknownEmail.catch((e: UnauthorizedException) => e),
      ]);

      expect(a).toBeInstanceOf(UnauthorizedException);
      expect((a as UnauthorizedException).getResponse()).toEqual(
        (b as UnauthorizedException).getResponse(),
      );
      expect((a as UnauthorizedException).getResponse()).toMatchObject({
        code: 'INVALID_CREDENTIALS',
      });
    });
  });

  describe('refresh', () => {
    it('should issue a new access token with the current role from the database', async () => {
      tokens.rotateRefreshToken.mockResolvedValue({ status: 'ok', userId: 'u1', token: 'new-raw' });
      users.findById.mockResolvedValue({ ...user(), role: UserRole.ADMIN });

      const session = await service.refresh('old-raw', meta);

      expect(tokens.signAccessToken).toHaveBeenCalledWith({ id: 'u1', role: UserRole.ADMIN });
      expect(session.refreshToken).toBe('new-raw');
    });

    it.each([['invalid'], ['reuse']])(
      'should reject with INVALID_REFRESH_TOKEN when rotation says %s',
      async (status) => {
        tokens.rotateRefreshToken.mockResolvedValue({ status, userId: 'u1' });

        await expect(service.refresh('x', meta)).rejects.toMatchObject({
          response: { code: 'INVALID_REFRESH_TOKEN' },
        });
      },
    );

    it('should reject when the user no longer exists', async () => {
      tokens.rotateRefreshToken.mockResolvedValue({ status: 'ok', userId: 'u1', token: 't' });
      users.findById.mockResolvedValue(null);

      await expect(service.refresh('x', meta)).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should revoke the token when there is one and do nothing otherwise', async () => {
      await service.logout('raw');
      await service.logout(undefined);

      expect(tokens.revokeRefreshToken).toHaveBeenCalledTimes(1);
      expect(tokens.revokeRefreshToken).toHaveBeenCalledWith('raw');
    });
  });
});
