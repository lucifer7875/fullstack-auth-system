import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager, IsNull } from 'typeorm';
import { ErrorCode } from '../../common/constants/error-codes';
import { randomToken, sha256 } from '../../common/utils/crypto.util';
import { hashPassword } from '../../common/utils/password.util';
import type { EnvironmentVariables } from '../../config/env.validation';
import { MailService } from '../mail/mail.service';
import type { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { EmailVerificationToken } from './entities/email-verification-token.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { TokenService } from './token.service';

const RESET_TTL_MS = 30 * 60_000;
const VERIFY_TTL_MS = 24 * 60 * 60_000;

type OneTimeToken = PasswordResetToken | EmailVerificationToken;
type OneTimeTokenType = typeof PasswordResetToken | typeof EmailVerificationToken;

const invalidToken = () =>
  new BadRequestException({
    code: ErrorCode.INVALID_OR_EXPIRED_TOKEN,
    message: 'This link is invalid or has expired',
  });

/**
 * Single-use emailed tokens: password reset (30 min) and email verification (24 h). Only the
 * SHA-256 hash is stored; the raw token exists in the email link alone.
 */
@Injectable()
export class AccountTokensService {
  // eslint-disable-next-line max-params -- Nest constructor injection, not an options object
  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokenService,
    private readonly mail: MailService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
    private readonly dataSource: DataSource,
  ) {}

  /** Always resolves the same way, so callers cannot learn which emails are registered. */
  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user) return;

    const raw = await this.issue(PasswordResetToken, user.id, RESET_TTL_MS);
    // Not awaited: SMTP latency must not reveal whether the account exists. Never rejects.
    void this.mail.sendPasswordResetEmail(user.email, this.link('reset-password', raw));
  }

  async resetPassword(rawToken: string, newPassword: string): Promise<void> {
    const rounds = this.config.get('BCRYPT_ROUNDS', { infer: true });

    await this.dataSource.transaction(async (manager) => {
      const record = await this.lock(manager, PasswordResetToken, rawToken);
      if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
        throw invalidToken();
      }

      await this.users.updatePassword(
        record.userId,
        await hashPassword(newPassword, rounds),
        manager,
      );
      await manager.update(PasswordResetToken, { id: record.id }, { usedAt: new Date() });
      // A reset is a "my password may be known to someone else" event: end every session.
      await this.tokens.revokeAllForUser(record.userId, manager);
    });
  }

  /** Creates a verification token and emails the link. Failures are swallowed by design. */
  async sendVerification(user: Pick<User, 'id' | 'email'>): Promise<void> {
    const raw = await this.issue(EmailVerificationToken, user.id, VERIFY_TTL_MS);
    void this.mail.sendVerificationEmail(user.email, this.link('verify-email', raw));
  }

  async verifyEmail(rawToken: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const record = await this.lock(manager, EmailVerificationToken, rawToken);
      if (!record) throw invalidToken();

      const user = await this.users.findById(record.userId);
      if (!user) throw invalidToken();
      if (user.emailVerifiedAt) return; // already verified: idempotent success

      if (record.usedAt || record.expiresAt.getTime() <= Date.now()) throw invalidToken();

      await manager.update(EmailVerificationToken, { id: record.id }, { usedAt: new Date() });
      await this.users.markEmailVerified(user.id);
    });
  }

  async resendVerification(userId: string): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user || user.emailVerifiedAt) return;
    await this.sendVerification(user);
  }

  /** Invalidates earlier unused tokens of the user, then stores a fresh one. */
  private async issue(type: OneTimeTokenType, userId: string, ttlMs: number): Promise<string> {
    const raw = randomToken();
    await this.dataSource.transaction(async (manager) => {
      await manager.update(type, { userId, usedAt: IsNull() }, { usedAt: new Date() });
      await manager.save(
        manager.create(type, {
          userId,
          tokenHash: sha256(raw),
          expiresAt: new Date(Date.now() + ttlMs),
          usedAt: null,
        }),
      );
    });
    return raw;
  }

  /** Row-locks the token so two concurrent uses cannot both succeed. */
  private lock(
    manager: EntityManager,
    type: OneTimeTokenType,
    rawToken: string,
  ): Promise<OneTimeToken | null> {
    return manager.findOne(type, {
      where: { tokenHash: sha256(rawToken) },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private link(path: string, rawToken: string): string {
    const base = this.config.get('APP_URL', { infer: true }).replace(/\/+$/, '');
    return `${base}/${path}?token=${encodeURIComponent(rawToken)}`;
  }
}
