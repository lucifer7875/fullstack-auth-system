import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, IsNull, Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '../../common/constants/user-role';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import { randomToken, sha256 } from '../../common/utils/crypto.util';
import { daysToMs } from '../../common/utils/duration.util';
import type { EnvironmentVariables } from '../../config/env.validation';
import { JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER } from './auth.constants';
import { RefreshToken } from './entities/refresh-token.entity';

export interface ClientMeta {
  userAgent: string | null;
  ipAddress: string | null;
}

export interface IssuedRefreshToken {
  /** The raw value goes to the client cookie only; the database keeps its hash. */
  token: string;
  record: RefreshToken;
}

export type RotationResult =
  | { status: 'ok'; userId: string; token: string }
  | { status: 'invalid' }
  /** A rotated token was presented again: assume theft and revoke the user's whole session set. */
  | { status: 'reuse'; userId: string };

interface AccessPayload {
  sub: string;
  role: UserRole;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
    private readonly dataSource: DataSource,
    @InjectRepository(RefreshToken) private readonly refreshTokens: Repository<RefreshToken>,
  ) {}

  signAccessToken(user: AuthUser): Promise<string> {
    const payload: AccessPayload = { sub: user.id, role: user.role };
    return this.jwt.signAsync(payload);
  }

  /** Throws the underlying JWT error (expired / malformed / wrong signature) for the guard to map. */
  async verifyAccessToken(token: string): Promise<AuthUser> {
    const payload = await this.jwt.verifyAsync<Partial<AccessPayload>>(token, {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (typeof payload.sub !== 'string' || !isRole(payload.role)) {
      throw new Error('Malformed access token payload');
    }
    return { id: payload.sub, role: payload.role };
  }

  issueRefreshToken(
    userId: string,
    meta: ClientMeta,
    manager?: EntityManager,
  ): Promise<IssuedRefreshToken> {
    return this.insertRefreshToken(manager ?? this.dataSource.manager, userId, meta);
  }

  /**
   * Single-use rotation in one transaction: the presented token is revoked and linked to its
   * replacement. The row is locked so two parallel refreshes cannot both succeed. Outcomes are
   * returned, not thrown, so reuse detection's "revoke everything" still commits.
   */
  rotateRefreshToken(rawToken: string, meta: ClientMeta): Promise<RotationResult> {
    return this.dataSource.transaction(async (manager): Promise<RotationResult> => {
      const current = await manager.findOne(RefreshToken, {
        where: { tokenHash: sha256(rawToken) },
        lock: { mode: 'pessimistic_write' },
      });
      if (!current) return { status: 'invalid' };

      if (current.revokedAt) {
        if (!current.replacedById) return { status: 'invalid' }; // revoked by logout
        await this.revokeAllForUser(current.userId, manager);
        return { status: 'reuse', userId: current.userId };
      }
      if (current.expiresAt.getTime() <= Date.now()) return { status: 'invalid' };

      const next = await this.insertRefreshToken(manager, current.userId, meta);
      await manager.update(
        RefreshToken,
        { id: current.id },
        { revokedAt: new Date(), replacedById: next.record.id },
      );
      return { status: 'ok', userId: current.userId, token: next.token };
    });
  }

  /** Idempotent: unknown or already revoked tokens are ignored. */
  async revokeRefreshToken(rawToken: string): Promise<void> {
    await this.refreshTokens.update(
      { tokenHash: sha256(rawToken), revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  async revokeAllForUser(userId: string, manager?: EntityManager): Promise<void> {
    const repository = manager ? manager.getRepository(RefreshToken) : this.refreshTokens;
    await repository.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  private async insertRefreshToken(
    manager: EntityManager,
    userId: string,
    meta: ClientMeta,
  ): Promise<IssuedRefreshToken> {
    const token = randomToken(64);
    const days = this.config.get('REFRESH_TOKEN_EXPIRES_DAYS', { infer: true });
    const record = await manager.save(
      manager.create(RefreshToken, {
        userId,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + daysToMs(days)),
        revokedAt: null,
        replacedById: null,
        userAgent: meta.userAgent,
        ipAddress: meta.ipAddress,
      }),
    );
    return { token, record };
  }
}

function isRole(value: unknown): value is UserRole {
  return Object.values(UserRole).includes(value as UserRole);
}
