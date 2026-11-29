import {
  ApiErrorResponse,
  ApiSuccessResponse,
} from '../src/common/interfaces/api-response.interface';
import {
  PASSWORD,
  TestApp,
  cookieHeader,
  cookiesFrom,
  createTestApp,
  rawSetCookie,
} from './helpers/create-test-app';

interface UserBody {
  user: { id: string; name: string; email: string; role: string; emailVerified: boolean };
}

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

describe('Auth (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  describe('POST /api/auth/register', () => {
    it('should create the account, hash the password and not log in (TC register)', async () => {
      const res = await register(t).expect(201);

      const body = res.body as ApiSuccessResponse<UserBody>;
      expect(body).toMatchObject({
        success: true,
        data: { user: { email: EMAIL, role: 'user', emailVerified: false } },
      });
      expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);
      expect(res.headers['set-cookie']).toBeUndefined();

      const rows = await t.dataSource.query<{ password_hash: string }[]>(
        'SELECT password_hash FROM users',
      );
      expect(rows[0]?.password_hash).toMatch(/^\$2b\$/);
      expect(rows[0]?.password_hash).not.toContain(PASSWORD);
    });

    it('should email a verification link to the new user', async () => {
      await register(t).expect(201);

      expect(t.mail.last('verification', EMAIL)?.link).toContain('/verify-email?token=');
    });

    it('should answer 409 EMAIL_ALREADY_EXISTS for the same email in another letter case', async () => {
      await register(t).expect(201);

      const res = await register(t, { email: 'JANE@Example.com' }).expect(409);

      expect(res.body as ApiErrorResponse).toMatchObject({
        error: { code: 'EMAIL_ALREADY_EXISTS' },
      });
    });

    it('should answer 422 with field details for weak input', async () => {
      const res = await register(t, { name: 'J', email: 'nope', password: 'short' }).expect(422);

      const { error } = res.body as ApiErrorResponse;
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details?.map((d) => d.field).sort()).toEqual(['email', 'name', 'password']);
    });

    it('should reject a self-assigned role with 422 and create nothing', async () => {
      await register(t, { role: 'admin' }).expect(422);

      const rows = await t.dataSource.query<unknown[]>('SELECT 1 FROM users');
      expect(rows).toHaveLength(0);
    });

    it('should treat SQL injection text as data, never a 500', async () => {
      const res = await register(t, { name: "Robert'); DROP TABLE users;--" }).expect(201);

      expect((res.body as ApiSuccessResponse<UserBody>).data.user.name).toContain('DROP TABLE');
      await t.http().get('/api/health').expect(200);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await register(t);
    });

    it('should set three httpOnly cookies and keep tokens out of the body', async () => {
      const res = await login(t).expect(200);

      const jar = cookiesFrom(res);
      expect(Object.keys(jar).sort()).toEqual(['access_token', 'has_session', 'refresh_token']);
      expect(rawSetCookie(res, 'access_token')).toMatch(/HttpOnly/i);
      expect(rawSetCookie(res, 'access_token')).toMatch(/SameSite=Lax/i);
      expect(rawSetCookie(res, 'refresh_token')).toMatch(/Path=\/api\/auth/);
      expect(rawSetCookie(res, 'refresh_token')).toMatch(/SameSite=Strict/i);
      expect(JSON.stringify(res.body)).not.toContain(jar.access_token ?? 'x');
    });

    it('should store only the hash of the refresh token', async () => {
      const res = await login(t).expect(200);

      const raw = cookiesFrom(res).refresh_token ?? '';
      const rows = await t.dataSource.query<{ token_hash: string }[]>(
        'SELECT token_hash FROM refresh_tokens',
      );
      expect(rows).toHaveLength(1);
      expect(rows[0]?.token_hash).toHaveLength(64);
      expect(rows[0]?.token_hash).not.toBe(raw);
    });

    it('should answer wrong password and unknown email with identical 401s', async () => {
      const wrongPassword = await login(t, { password: 'Wrong!Pass1' }).expect(401);
      const unknownEmail = await login(t, { email: 'who@example.com' }).expect(401);

      expect(wrongPassword.body).toEqual(unknownEmail.body);
      expect(wrongPassword.body as ApiErrorResponse).toMatchObject({
        error: { code: 'INVALID_CREDENTIALS' },
      });
    });

    it('should treat SQL injection text as data', async () => {
      const res = await login(t, { email: "' OR 1=1 --", password: "' OR 1=1 --" });

      expect([401, 422]).toContain(res.status);
    });
  });

  describe('GET /api/users/me', () => {
    it('should return the profile for a logged-in user without any secret', async () => {
      await register(t);
      const jar = cookiesFrom(await login(t));

      const res = await t.http().get('/api/users/me').set('Cookie', cookieHeader(jar)).expect(200);

      expect((res.body as ApiSuccessResponse<UserBody>).data.user).toMatchObject({
        email: EMAIL,
        name: 'Jane Doe',
      });
      expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);
    });

    it('should accept a Bearer token as a fallback', async () => {
      await register(t);
      const { access_token } = cookiesFrom(await login(t));

      await t
        .http()
        .get('/api/users/me')
        .set('Authorization', `Bearer ${access_token}`)
        .expect(200);
    });

    it('should answer 401 UNAUTHENTICATED without a cookie', async () => {
      const res = await t.http().get('/api/users/me').expect(401);

      expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
    });

    it('should answer 401 INVALID_TOKEN for a tampered token', async () => {
      await register(t);
      const { access_token = '' } = cookiesFrom(await login(t));
      const tampered = `${access_token.slice(0, -4)}AAAA`;

      const res = await t
        .http()
        .get('/api/users/me')
        .set('Cookie', `access_token=${tampered}`)
        .expect(401);

      expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'INVALID_TOKEN' } });
    });

    it('should reject an alg=none token', async () => {
      const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
      const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 'x', role: 'admin' })}.`;

      await t.http().get('/api/users/me').set('Cookie', `access_token=${none}`).expect(401);
    });
  });

  describe('POST /api/auth/refresh and logout', () => {
    let jar: Record<string, string>;

    beforeEach(async () => {
      await register(t);
      jar = cookiesFrom(await login(t));
    });

    it('should rotate the refresh token and link the old row to the new one', async () => {
      const res = await t
        .http()
        .post('/api/auth/refresh')
        .set('Cookie', cookieHeader(jar))
        .expect(200);

      const next = cookiesFrom(res);
      expect(next.refresh_token).toBeDefined();
      expect(next.refresh_token).not.toBe(jar.refresh_token);
      const rows = await t.dataSource.query<
        { revoked_at: Date | null; replaced_by_id: string | null }[]
      >('SELECT revoked_at, replaced_by_id FROM refresh_tokens ORDER BY created_at');
      expect(rows).toHaveLength(2);
      expect(rows[0]?.revoked_at).not.toBeNull();
      expect(rows[0]?.replaced_by_id).not.toBeNull();
      expect(rows[1]?.revoked_at).toBeNull();
    });

    it('should revoke every session when a rotated token is replayed (reuse detection)', async () => {
      const rotated = cookiesFrom(
        await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(jar)).expect(200),
      );

      const replay = await t
        .http()
        .post('/api/auth/refresh')
        .set('Cookie', cookieHeader(jar))
        .expect(401);

      expect(replay.body as ApiErrorResponse).toMatchObject({
        error: { code: 'INVALID_REFRESH_TOKEN' },
      });
      // The attacker's replay also killed the legitimate, newest token.
      await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(rotated)).expect(401);
    });

    it('should answer 401 UNAUTHENTICATED and clear cookies when there is no refresh cookie', async () => {
      const res = await t.http().post('/api/auth/refresh').expect(401);

      expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
      expect(cookiesFrom(res).refresh_token).toBe('');
    });

    it('should not allow refreshing after logout, and logout is idempotent', async () => {
      const out = await t
        .http()
        .post('/api/auth/logout')
        .set('Cookie', cookieHeader(jar))
        .expect(200);
      expect(cookiesFrom(out)).toMatchObject({
        access_token: '',
        refresh_token: '',
        has_session: '',
      });

      await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(jar)).expect(401);
      await t.http().post('/api/auth/logout').set('Cookie', cookieHeader(jar)).expect(200);
      await t.http().post('/api/auth/logout').expect(200);
    });

    it('should answer 401 for an expired refresh token', async () => {
      await t.dataSource.query(
        `UPDATE refresh_tokens SET expires_at = now() - interval '1 minute'`,
      );

      await t.http().post('/api/auth/refresh').set('Cookie', cookieHeader(jar)).expect(401);
    });
  });
});
