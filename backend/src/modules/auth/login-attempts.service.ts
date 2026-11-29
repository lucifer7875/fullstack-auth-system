import {
  HttpException,
  HttpStatus,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '../../common/constants/error-codes';
import type { EnvironmentVariables } from '../../config/env.validation';

interface Attempts {
  count: number;
  windowEndsAt: number;
}

const SWEEP_INTERVAL_MS = 5 * 60_000;

/**
 * Counts FAILED logins per `ip + email` in memory, so a correct password never uses up an
 * attempt, one attacker cannot spray many accounts, and one account cannot be brute-forced.
 * In-memory is right for a single instance; several instances would need a shared store.
 */
@Injectable()
export class LoginAttemptsService implements OnModuleInit, OnModuleDestroy {
  private readonly attempts = new Map<string, Attempts>();
  private sweeper?: NodeJS.Timeout;

  constructor(private readonly config: ConfigService<EnvironmentVariables, true>) {}

  onModuleInit(): void {
    this.sweeper = setInterval(() => this.sweep(), SWEEP_INTERVAL_MS);
    this.sweeper.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.sweeper);
  }

  /** Call BEFORE checking the password. Throws 429 once the failure limit is reached. */
  assertAllowed(ip: string | null, email: string): void {
    const entry = this.current(this.key(ip, email));
    if (!entry || entry.count < this.config.get('LOGIN_MAX_ATTEMPTS', { infer: true })) return;

    const retryAfter = Math.max(1, Math.ceil((entry.windowEndsAt - Date.now()) / 1000));
    throw new HttpException(
      {
        code: ErrorCode.TOO_MANY_REQUESTS,
        message: `Too many failed login attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
        retryAfter,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  recordFailure(ip: string | null, email: string): void {
    const key = this.key(ip, email);
    const entry = this.current(key);
    if (entry) {
      entry.count += 1;
      return;
    }
    const windowMs = this.config.get('LOGIN_WINDOW_MINUTES', { infer: true }) * 60_000;
    this.attempts.set(key, { count: 1, windowEndsAt: Date.now() + windowMs });
  }

  reset(ip: string | null, email: string): void {
    this.attempts.delete(this.key(ip, email));
  }

  private current(key: string): Attempts | undefined {
    const entry = this.attempts.get(key);
    if (entry && entry.windowEndsAt <= Date.now()) {
      this.attempts.delete(key);
      return undefined;
    }
    return entry;
  }

  private sweep(): void {
    for (const key of this.attempts.keys()) this.current(key);
  }

  private key(ip: string | null, email: string): string {
    return `${ip ?? 'unknown'}:${email.trim().toLowerCase()}`;
  }
}
