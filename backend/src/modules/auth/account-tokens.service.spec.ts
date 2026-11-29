import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { sha256 } from '../../common/utils/crypto.util';
import { MailService } from '../mail/mail.service';
import type { UsersService } from '../users/users.service';
import { AccountTokensService } from './account-tokens.service';
import { EmailVerificationToken } from './entities/email-verification-token.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import type { TokenService } from './token.service';

describe('AccountTokensService', () => {
  const manager = {
    update: jest.fn(),
    save: jest.fn((v: object) => Promise.resolve(v)),
    create: jest.fn((_t: unknown, v: object) => v),
    findOne: jest.fn(),
  };
  const dataSource = {
    transaction: jest.fn((work: (m: typeof manager) => Promise<unknown>) => work(manager)),
  };
  const users = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    updatePassword: jest.fn(),
    markEmailVerified: jest.fn(),
  };
  const tokens = { revokeAllForUser: jest.fn() };
  const mail: jest.Mocked<MailService> = {
    sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
  };
  const config = {
    get: (key: string) => ({ APP_URL: 'http://localhost:3000/', BCRYPT_ROUNDS: 4 })[key],
  };
  let service: AccountTokensService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AccountTokensService(
      users as unknown as UsersService,
      tokens as unknown as TokenService,
      mail,
      config as unknown as ConfigService<never, true>,
      dataSource as unknown as DataSource,
    );
  });

  const record = (over: object = {}) => ({
    id: 'tok-1',
    userId: 'u1',
    usedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
    ...over,
  });
  const sentLink = (fn: jest.Mock) => String((fn.mock.calls[0] as string[])[1]);

  describe('requestPasswordReset', () => {
    it('should do nothing (and not fail) for an unknown email', async () => {
      users.findByEmail.mockResolvedValue(null);

      await expect(service.requestPasswordReset('x@example.com')).resolves.toBeUndefined();
      expect(mail.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('should store only the hash and email a link carrying the raw token', async () => {
      users.findByEmail.mockResolvedValue({ id: 'u1', email: 'jane@example.com' });

      await service.requestPasswordReset('jane@example.com');

      const link = sentLink(mail.sendPasswordResetEmail as jest.Mock);
      const raw = new URL(link).searchParams.get('token') ?? '';
      expect(link.startsWith('http://localhost:3000/reset-password?token=')).toBe(true);
      const saved = manager.save.mock.calls[0]?.[0] as { tokenHash: string; expiresAt: Date };
      expect(saved.tokenHash).toBe(sha256(raw));
      expect(saved.tokenHash).not.toBe(raw);
      expect(saved.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 30 * 60_000);
      // Earlier unused tokens are invalidated first.
      expect(manager.update).toHaveBeenCalledWith(
        PasswordResetToken,
        expect.objectContaining({ userId: 'u1' }),
        expect.objectContaining({ usedAt: expect.any(Date) as Date }),
      );
    });
  });

  describe('resetPassword', () => {
    it.each([
      ['unknown', null],
      ['used', record({ usedAt: new Date() })],
      ['expired', record({ expiresAt: new Date(Date.now() - 1) })],
    ])('should reject a %s token with INVALID_OR_EXPIRED_TOKEN', async (_name, found) => {
      manager.findOne.mockResolvedValue(found);

      const attempt = service.resetPassword('raw', 'N3wPassword');

      await expect(attempt).rejects.toBeInstanceOf(BadRequestException);
      await expect(attempt).rejects.toMatchObject({
        response: { code: 'INVALID_OR_EXPIRED_TOKEN' },
      });
      expect(users.updatePassword).not.toHaveBeenCalled();
    });

    it('should set the new password, burn the token and revoke every session, atomically', async () => {
      manager.findOne.mockResolvedValue(record());

      await service.resetPassword('raw', 'N3wPassword');

      expect(users.updatePassword).toHaveBeenCalledWith(
        'u1',
        expect.stringMatching(/^\$2b\$/),
        manager,
      );
      expect(manager.update).toHaveBeenCalledWith(
        PasswordResetToken,
        { id: 'tok-1' },
        expect.objectContaining({ usedAt: expect.any(Date) as Date }),
      );
      expect(tokens.revokeAllForUser).toHaveBeenCalledWith('u1', manager);
    });
  });

  describe('verifyEmail', () => {
    it('should verify the email and burn the token', async () => {
      manager.findOne.mockResolvedValue(record());
      users.findById.mockResolvedValue({ id: 'u1', emailVerifiedAt: null });

      await service.verifyEmail('raw');

      expect(users.markEmailVerified).toHaveBeenCalledWith('u1');
      expect(manager.update).toHaveBeenCalledWith(
        EmailVerificationToken,
        { id: 'tok-1' },
        expect.objectContaining({ usedAt: expect.any(Date) as Date }),
      );
    });

    it('should succeed idempotently when the email is already verified', async () => {
      manager.findOne.mockResolvedValue(record({ usedAt: new Date() }));
      users.findById.mockResolvedValue({ id: 'u1', emailVerifiedAt: new Date() });

      await expect(service.verifyEmail('raw')).resolves.toBeUndefined();
      expect(users.markEmailVerified).not.toHaveBeenCalled();
    });

    it.each([
      ['unknown', null],
      ['used', record({ usedAt: new Date() })],
      ['expired', record({ expiresAt: new Date(Date.now() - 1) })],
    ])('should reject a %s token for an unverified user', async (_name, found) => {
      manager.findOne.mockResolvedValue(found);
      users.findById.mockResolvedValue({ id: 'u1', emailVerifiedAt: null });

      await expect(service.verifyEmail('raw')).rejects.toMatchObject({
        response: { code: 'INVALID_OR_EXPIRED_TOKEN' },
      });
    });
  });

  describe('resendVerification', () => {
    it('should send nothing when the user is already verified', async () => {
      users.findById.mockResolvedValue({ id: 'u1', email: 'a@b.co', emailVerifiedAt: new Date() });

      await service.resendVerification('u1');

      expect(mail.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('should send a fresh link to an unverified user', async () => {
      users.findById.mockResolvedValue({ id: 'u1', email: 'a@b.co', emailVerifiedAt: null });

      await service.resendVerification('u1');

      expect(sentLink(mail.sendVerificationEmail as jest.Mock)).toContain('/verify-email?token=');
    });
  });
});
