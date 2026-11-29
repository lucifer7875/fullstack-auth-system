import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '../../common/constants/error-codes';
import { hashPassword, verifyPassword } from '../../common/utils/password.util';
import type { EnvironmentVariables } from '../../config/env.validation';
import type { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import { AccountTokensService } from './account-tokens.service';
import { LoginAttemptsService } from './login-attempts.service';
import { ClientMeta, TokenService } from './token.service';

export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

const invalidCredentials = () =>
  new UnauthorizedException({
    code: ErrorCode.INVALID_CREDENTIALS,
    message: 'Invalid email or password',
  });

const invalidRefreshToken = () =>
  new UnauthorizedException({
    code: ErrorCode.INVALID_REFRESH_TOKEN,
    message: 'Your session is no longer valid, please log in again',
  });

@Injectable()
export class AuthService implements OnModuleInit {
  /** Compared against when the email is unknown, so response time does not reveal it. */
  private dummyHash = '';
  private readonly logger = new Logger(AuthService.name);

  // eslint-disable-next-line max-params -- Nest constructor injection, not an options object
  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokenService,
    private readonly accountTokens: AccountTokensService,
    private readonly loginAttempts: LoginAttemptsService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async onModuleInit(): Promise<void> {
    this.dummyHash = await hashPassword('timing-equaliser', this.rounds());
  }

  async register(dto: RegisterDto): Promise<User> {
    const passwordHash = await hashPassword(dto.password, this.rounds());
    const user = await this.users.create({ name: dto.name, email: dto.email, passwordHash });
    await this.sendVerificationSafely(user);
    return user;
  }

  async login(dto: LoginDto, meta: ClientMeta): Promise<Session> {
    // Checked before the password, so a locked-out client learns nothing from the answer.
    this.loginAttempts.assertAllowed(meta.ipAddress, dto.email);

    const user = await this.users.findByEmailWithPassword(dto.email);
    // Always run one bcrypt comparison, and give one identical error for both failure modes.
    const matches = await verifyPassword(dto.password, user?.passwordHash ?? this.dummyHash);
    if (!user || !matches) {
      this.loginAttempts.recordFailure(meta.ipAddress, dto.email);
      throw invalidCredentials();
    }

    this.loginAttempts.reset(meta.ipAddress, dto.email);
    return this.startSession(user, meta);
  }

  async refresh(rawToken: string, meta: ClientMeta): Promise<Session> {
    const result = await this.tokens.rotateRefreshToken(rawToken, meta);
    if (result.status !== 'ok') throw invalidRefreshToken();

    // Re-read the user so role changes apply and deleted accounts cannot refresh.
    const user = await this.users.findById(result.userId);
    if (!user) throw invalidRefreshToken();

    return {
      user,
      accessToken: await this.tokens.signAccessToken({ id: user.id, role: user.role }),
      refreshToken: result.token,
    };
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (rawToken) await this.tokens.revokeRefreshToken(rawToken);
  }

  private async startSession(user: User, meta: ClientMeta): Promise<Session> {
    const [accessToken, refresh] = await Promise.all([
      this.tokens.signAccessToken({ id: user.id, role: user.role }),
      this.tokens.issueRefreshToken(user.id, meta),
    ]);
    return { user, accessToken, refreshToken: refresh.token };
  }

  /** Registration must succeed even if the verification token or email cannot be produced. */
  private async sendVerificationSafely(user: User): Promise<void> {
    try {
      await this.accountTokens.sendVerification(user);
    } catch (error) {
      this.logger.error(
        `Could not create a verification token: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }
  }

  private rounds(): number {
    return this.config.get('BCRYPT_ROUNDS', { infer: true });
  }
}
