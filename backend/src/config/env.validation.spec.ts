import { NodeEnv, validateEnv } from './env.validation';

const validEnv = {
  CLIENT_ORIGIN: 'http://localhost:3000',
  APP_URL: 'http://localhost:3000',
  DB_TYPE: 'postgres',
  DB_HOST: 'localhost',
  DB_NAME: 'auth_db',
  DB_USER: 'postgres',
  DB_PASSWORD: 'postgres',
  JWT_ACCESS_SECRET: 'a-random-secret-that-is-at-least-32-characters-long',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
  MAIL_FROM: 'Auth System <noreply@example.com>',
};

describe('validateEnv', () => {
  it('applies defaults to optional variables', () => {
    const env = validateEnv(validEnv);

    expect(env).toMatchObject({
      NODE_ENV: NodeEnv.Development,
      PORT: 4000,
      DB_TYPE: 'postgres',
      DB_PORT: 5432,
      SMTP_SECURE: false,
      SMTP_TLS_REJECT_UNAUTHORIZED: true,
      RATE_LIMIT_ENABLED: true,
      TRUST_PROXY: false,
      JWT_ACCESS_EXPIRES_IN: '15m',
      REFRESH_TOKEN_EXPIRES_DAYS: 7,
      BCRYPT_ROUNDS: 12,
      COOKIE_SECURE: false,
    });
  });

  it('converts numeric and boolean strings from process.env', () => {
    const env = validateEnv({ ...validEnv, PORT: '5000', COOKIE_SECURE: 'true' });

    expect(env.PORT).toBe(5000);
    expect(env.COOKIE_SECURE).toBe(true);
  });

  it('treats COOKIE_SECURE="false" as false, not as a truthy string', () => {
    expect(validateEnv({ ...validEnv, COOKIE_SECURE: 'false' }).COOKIE_SECURE).toBe(false);
  });

  it('fails when a required variable is missing, naming the variable', () => {
    const { JWT_ACCESS_SECRET: _omitted, ...withoutSecret } = validEnv;

    expect(() => validateEnv(withoutSecret)).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('rejects a JWT secret shorter than 32 characters', () => {
    expect(() => validateEnv({ ...validEnv, JWT_ACCESS_SECRET: 'too-short' })).toThrow(
      /at least 32 characters/,
    );
  });

  it('rejects the placeholder secret copied from .env.example', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        JWT_ACCESS_SECRET: 'change_me_to_a_random_string_of_at_least_32_chars',
      }),
    ).toThrow(/placeholder/);
  });

  it('lets rate limiting be switched off and the proxy be trusted explicitly', () => {
    const env = validateEnv({ ...validEnv, RATE_LIMIT_ENABLED: 'false', TRUST_PROXY: 'true' });

    expect(env.RATE_LIMIT_ENABLED).toBe(false);
    expect(env.TRUST_PROXY).toBe(true);
  });

  it('verifies SMTP certificates unless explicitly disabled', () => {
    expect(validateEnv(validEnv).SMTP_TLS_REJECT_UNAUTHORIZED).toBe(true);
    expect(
      validateEnv({ ...validEnv, SMTP_TLS_REJECT_UNAUTHORIZED: 'false' })
        .SMTP_TLS_REJECT_UNAUTHORIZED,
    ).toBe(false);
  });

  it('rejects an unsupported DB_TYPE', () => {
    expect(() => validateEnv({ ...validEnv, DB_TYPE: 'mysql' })).toThrow(/DB_TYPE/);
  });

  it('requires the SMTP host, port and sender', () => {
    const { SMTP_HOST: _host, MAIL_FROM: _from, ...rest } = validEnv;

    expect(() => validateEnv(rest)).toThrow(/SMTP_HOST[\s\S]*MAIL_FROM|MAIL_FROM[\s\S]*SMTP_HOST/);
  });

  it('treats SMTP credentials as optional', () => {
    const env = validateEnv(validEnv);

    expect(env.SMTP_USER).toBeUndefined();
    expect(env.SMTP_PASSWORD).toBeUndefined();
  });

  it('rejects an out-of-range port', () => {
    expect(() => validateEnv({ ...validEnv, PORT: '70000' })).toThrow(/PORT/);
  });

  it('does not leak secret values in the error message', () => {
    const secret = 'short-secret-value';

    let message = '';
    try {
      validateEnv({ ...validEnv, JWT_ACCESS_SECRET: secret });
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain('JWT_ACCESS_SECRET');
    expect(message).not.toContain(secret);
  });

  it('refuses to run tests against a database that is not named *_test', () => {
    expect(() => validateEnv({ ...validEnv, NODE_ENV: 'test' })).toThrow(/must end with "_test"/);
    expect(() =>
      validateEnv({ ...validEnv, NODE_ENV: 'test', DB_NAME: 'auth_db_test' }),
    ).not.toThrow();
  });
});
