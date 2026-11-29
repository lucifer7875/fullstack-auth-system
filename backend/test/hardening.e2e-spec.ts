import { JwtService } from '@nestjs/jwt';
import { User } from '../src/modules/users/entities/user.entity';
import { ApiErrorResponse } from '../src/common/interfaces/api-response.interface';
import {
  PASSWORD,
  TestApp,
  cookieHeader,
  cookiesFrom,
  createTestApp,
} from './helpers/create-test-app';

const EMAIL = 'jane@example.com';
const register = (t: TestApp, over: object = {}) =>
  t
    .http()
    .post('/api/auth/register')
    .send({ name: 'Jane Doe', email: EMAIL, password: PASSWORD, ...over });
const login = (t: TestApp, over: object = {}) =>
  t
    .http()
    .post('/api/auth/login')
    .send({ email: EMAIL, password: PASSWORD, ...over });
const payloadOf = (jwt = ''): Record<string, unknown> =>
  JSON.parse(Buffer.from(jwt.split('.')[1] ?? '', 'base64url').toString()) as Record<
    string,
    unknown
  >;
const codeOf = (res: { body: unknown }): string => (res.body as ApiErrorResponse).error.code;

/** Remaining test-case tickets (registration, login, refresh, logout, guard, profile, database). */
describe('Hardening (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  describe('registration', () => {
    it('TC-BE-REG-007: should reject a password longer than 72 characters', async () => {
      const res = await register(t, { password: `Aa1${'x'.repeat(70)}` }).expect(422);

      expect(codeOf(res)).toBe('VALIDATION_ERROR');
    });

    it('TC-BE-REG-008: should store the email trimmed and lower-cased', async () => {
      await register(t, { email: '  JANE@Example.COM  ' }).expect(201);

      const rows = await t.dataSource.query<{ email: string }[]>('SELECT email FROM users');
      expect(rows.map((row) => row.email)).toEqual([EMAIL]);
    });

    it('TC-BE-REG-009: should answer 400 BAD_REQUEST for malformed JSON', async () => {
      const res = await t
        .http()
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{"name":')
        .expect(400);

      expect(codeOf(res)).toBe('BAD_REQUEST');
    });

    it('TC-BE-REG-010: should let exactly one of two simultaneous registrations win', async () => {
      const results = await Promise.all([register(t), register(t)]);

      expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
      const rows = await t.dataSource.query<unknown[]>('SELECT 1 FROM users');
      expect(rows).toHaveLength(1);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await register(t);
    });

    it('TC-BE-LOGIN-005: should issue a 15 minute HS256 JWT with sub, role, iss and aud', async () => {
      const { access_token = '' } = cookiesFrom(await login(t));

      const claims = payloadOf(access_token);
      expect(claims).toMatchObject({ role: 'user', iss: 'auth-backend', aud: 'auth-web' });
      expect(typeof claims.sub).toBe('string');
      expect(Number(claims.exp) - Number(claims.iat)).toBe(900);
      expect(
        JSON.parse(Buffer.from(access_token.split('.')[0] ?? '', 'base64url').toString()),
      ).toMatchObject({ alg: 'HS256' });
    });

    it('TC-BE-LOGIN-006: should answer 422 for an invalid email or an empty password', async () => {
      const res = await login(t, { email: 'nope', password: '' }).expect(422);

      const fields = (res.body as ApiErrorResponse).error.details?.map((d) => d.field).sort();
      expect(fields).toEqual(['email', 'password']);
    });

    it('TC-BE-LOGIN-007: should log in regardless of the email letter case', async () => {
      await login(t, { email: 'JANE@EXAMPLE.COM' }).expect(200);
    });

    it('TC-BE-LOGIN-008: should create a separate refresh token for every login', async () => {
      await login(t).expect(200);
      await login(t).expect(200);

      const rows = await t.dataSource.query<unknown[]>('SELECT 1 FROM refresh_tokens');
      expect(rows).toHaveLength(2);
    });
  });

  describe('refresh and logout', () => {
    let jar: Record<string, string>;

    beforeEach(async () => {
      await register(t);
      jar = cookiesFrom(await login(t));
    });

    it('TC-BE-REF-002: should issue an access token that works on a protected route', async () => {
      const refreshed = cookiesFrom(
        await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(jar)).expect(200),
      );

      await t.http().get('/api/users/me').set('Cookie', cookieHeader(refreshed)).expect(200);
    });

    it('TC-BE-REF-004: should answer 401 INVALID_REFRESH_TOKEN for an unknown token', async () => {
      const res = await t
        .http()
        .post('/api/auth/refresh')
        .set('Cookie', 'refresh_token=not-a-real-token')
        .expect(401);

      expect(codeOf(res)).toBe('INVALID_REFRESH_TOKEN');
    });

    it('TC-BE-REF-007: should pick up a role change on refresh', async () => {
      await t.dataSource.query(`UPDATE users SET role = 'admin'`);

      const refreshed = cookiesFrom(
        await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(jar)).expect(200),
      );

      expect(payloadOf(refreshed.access_token).role).toBe('admin');
    });

    it('TC-BE-OUT-001: should mark the refresh token revoked in the database', async () => {
      await t.http().post('/api/auth/logout').set('Cookie', cookieHeader(jar)).expect(200);

      const rows = await t.dataSource.query<{ revoked_at: Date | null }[]>(
        'SELECT revoked_at FROM refresh_tokens',
      );
      expect(rows[0]?.revoked_at).not.toBeNull();
    });

    it('TC-BE-OUT-005: should only end the current session', async () => {
      const other = cookiesFrom(await login(t));

      await t.http().post('/api/auth/logout').set('Cookie', cookieHeader(jar)).expect(200);

      await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(other)).expect(200);
    });

    it('TC-BE-OUT-006: should not accept GET on the logout route', async () => {
      await t.http().get('/api/auth/logout').set('Cookie', cookieHeader(jar)).expect(404);
    });
  });

  describe('guard and profile', () => {
    it('TC-BE-GUARD-002: should answer 401 TOKEN_EXPIRED for an expired access token', async () => {
      await register(t);
      const { access_token = '' } = cookiesFrom(await login(t));
      const { sub } = payloadOf(access_token);
      const jwt = t.app.get(JwtService, { strict: false });
      const expired = await jwt.signAsync({ sub, role: 'user' }, { expiresIn: -10 });

      const res = await t
        .http()
        .get('/api/users/me')
        .set('Cookie', `access_token=${expired}`)
        .expect(401);

      expect(codeOf(res)).toBe('TOKEN_EXPIRED');
    });

    it('TC-BE-GUARD-003: should answer 401 INVALID_TOKEN for a token signed with another secret', async () => {
      const forged = await new JwtService({
        secret: 'some-other-secret-0123456789-abcdefghijkl',
      }).signAsync({ sub: 'x', role: 'admin' }, { issuer: 'auth-backend', audience: 'auth-web' });

      const res = await t
        .http()
        .get('/api/users/me')
        .set('Cookie', `access_token=${forged}`)
        .expect(401);

      expect(codeOf(res)).toBe('INVALID_TOKEN');
    });

    it('TC-BE-PROF-004: should answer 401 when the account was deleted but the token is still valid', async () => {
      await register(t);
      const jar = cookiesFrom(await login(t));
      await t.dataSource.query('DELETE FROM users');

      const res = await t.http().get('/api/users/me').set('Cookie', cookieHeader(jar)).expect(401);

      expect(codeOf(res)).toBe('UNAUTHENTICATED');
    });
  });

  describe('database', () => {
    it('TC-BE-DB-003: should enforce a unique email in the database itself', async () => {
      const insert = `INSERT INTO users (name, email, password_hash) VALUES ('A', 'dup@example.com', 'x')`;
      await t.dataSource.query(insert);

      await expect(t.dataSource.query(insert)).rejects.toMatchObject({ code: '23505' });
    });

    it('TC-BE-DB-004: should delete refresh tokens together with their user', async () => {
      await register(t);
      await login(t);

      await t.dataSource.query('DELETE FROM users');

      const rows = await t.dataSource.query<unknown[]>('SELECT 1 FROM refresh_tokens');
      expect(rows).toHaveLength(0);
    });

    it('TC-BE-DB-005: should give every table created_at and updated_at', async () => {
      const rows = await t.dataSource.query<{ table_name: string; n: string }[]>(
        `SELECT table_name, count(*) AS n FROM information_schema.columns
         WHERE table_schema = 'public' AND column_name IN ('created_at', 'updated_at')
           AND table_name IN ('users', 'refresh_tokens', 'password_reset_tokens', 'email_verification_tokens')
         GROUP BY table_name`,
      );

      expect(rows).toHaveLength(4);
      expect(rows.every((row) => Number(row.n) === 2)).toBe(true);
    });

    it('TC-BE-DB-006: should not load password_hash unless it is selected explicitly', async () => {
      await register(t);

      const user = await t.dataSource.getRepository(User).findOneByOrFail({ email: EMAIL });

      expect(user.passwordHash).toBeUndefined();
    });
  });

  describe('email verification', () => {
    it('TC-BE-VER-003: should reject an expired verification token', async () => {
      await register(t);
      const token = t.mail.last('verification', EMAIL)?.token;
      await t.dataSource.query(
        `UPDATE email_verification_tokens SET expires_at = now() - interval '1 minute'`,
      );

      const res = await t.http().post('/api/auth/verify-email').send({ token }).expect(400);

      expect(codeOf(res)).toBe('INVALID_OR_EXPIRED_TOKEN');
    });
  });
});
