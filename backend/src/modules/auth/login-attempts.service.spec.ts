import { HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoginAttemptsService } from './login-attempts.service';

describe('LoginAttemptsService', () => {
  const values: Record<string, number> = { LOGIN_MAX_ATTEMPTS: 3, LOGIN_WINDOW_MINUTES: 15 };
  let service: LoginAttemptsService;

  beforeEach(() => {
    jest.useFakeTimers();
    service = new LoginAttemptsService({
      get: (k: string) => values[k],
    } as unknown as ConfigService<never, true>);
  });
  afterEach(() => jest.useRealTimers());

  const fail = (times: number, ip = '1.1.1.1', email = 'a@example.com') => {
    for (let i = 0; i < times; i += 1) service.recordFailure(ip, email);
  };

  it('should allow attempts until the failure limit is reached, then answer 429', () => {
    fail(2);
    expect(() => service.assertAllowed('1.1.1.1', 'a@example.com')).not.toThrow();

    fail(1);
    let caught: unknown;
    try {
      service.assertAllowed('1.1.1.1', 'a@example.com');
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(HttpException);
    expect((caught as HttpException).getStatus()).toBe(429);
    expect((caught as HttpException).getResponse()).toMatchObject({
      code: 'TOO_MANY_REQUESTS',
      retryAfter: 900,
    });
  });

  it('should key on ip + email, so other accounts and other IPs are unaffected', () => {
    fail(3);

    expect(() => service.assertAllowed('1.1.1.1', 'other@example.com')).not.toThrow();
    expect(() => service.assertAllowed('2.2.2.2', 'a@example.com')).not.toThrow();
  });

  it('should treat the email case-insensitively', () => {
    fail(3, '1.1.1.1', 'A@Example.com');

    expect(() => service.assertAllowed('1.1.1.1', 'a@example.com')).toThrow(HttpException);
  });

  it('should forget failures after a successful login', () => {
    fail(3);
    service.reset('1.1.1.1', 'a@example.com');

    expect(() => service.assertAllowed('1.1.1.1', 'a@example.com')).not.toThrow();
  });

  it('should unlock when the window has passed', () => {
    fail(3);
    jest.advanceTimersByTime(15 * 60_000 + 1);

    expect(() => service.assertAllowed('1.1.1.1', 'a@example.com')).not.toThrow();
  });
});
