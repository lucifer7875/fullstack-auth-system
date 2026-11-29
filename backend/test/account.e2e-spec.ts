import { UserRole } from '../src/common/constants/user-role';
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
} from './helpers/create-test-app';

const EMAIL = 'jane@example.com';
const ADMIN = 'admin@example.com';
const NEW_PASSWORD = 'N3w!Password';

interface UsersPage {
  items: { email: string; role: string }[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

describe('Password reset, email verification and roles (e2e)', () => {
  let t: TestApp;
  const login = (email: string, password = PASSWORD) =>
    t.http().post('/api/auth/login').send({ email, password });
  const sessionFor = async (email: string) =>
    cookieHeader(cookiesFrom(await login(email).expect(200)));

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  describe('password reset', () => {
    beforeEach(async () => {
      await t.createUser({ email: EMAIL });
    });

    it('should answer identically for known and unknown emails and mail only the known one', async () => {
      const known = await t
        .http()
        .post('/api/auth/forgot-password')
        .send({ email: EMAIL })
        .expect(200);
      const unknown = await t
        .http()
        .post('/api/auth/forgot-password')
        .send({ email: 'x@example.com' })
        .expect(200);

      expect(known.body).toEqual(unknown.body);
      expect(t.mail.sent.filter((m) => m.kind === 'password-reset')).toHaveLength(1);
      expect(t.mail.last('password-reset', EMAIL)?.link).toContain('/reset-password?token=');
    });

    it('should let the token be used once, switch the password and end all sessions', async () => {
      const session = await sessionFor(EMAIL);
      await t.http().post('/api/auth/forgot-password').send({ email: EMAIL });
      const token = t.mail.last('password-reset', EMAIL)?.token;

      await t
        .http()
        .post('/api/auth/reset-password')
        .send({ token, password: NEW_PASSWORD })
        .expect(200);

      await login(EMAIL, PASSWORD).expect(401);
      await login(EMAIL, NEW_PASSWORD).expect(200);
      await t.http().post('/api/auth/refresh').set('Cookie', session).expect(401);

      const second = await t
        .http()
        .post('/api/auth/reset-password')
        .send({ token, password: 'An0ther!Pass' })
        .expect(400);
      expect(second.body as ApiErrorResponse).toMatchObject({
        error: { code: 'INVALID_OR_EXPIRED_TOKEN' },
      });
    });

    it('should reject an expired token', async () => {
      await t.http().post('/api/auth/forgot-password').send({ email: EMAIL });
      const token = t.mail.last('password-reset', EMAIL)?.token;
      await t.dataSource.query(
        `UPDATE password_reset_tokens SET expires_at = now() - interval '1 minute'`,
      );

      await t
        .http()
        .post('/api/auth/reset-password')
        .send({ token, password: NEW_PASSWORD })
        .expect(400);
    });

    it('should invalidate an earlier link when a new one is requested', async () => {
      await t.http().post('/api/auth/forgot-password').send({ email: EMAIL });
      const first = t.mail.last('password-reset', EMAIL)?.token;
      await t.http().post('/api/auth/forgot-password').send({ email: EMAIL });

      await t
        .http()
        .post('/api/auth/reset-password')
        .send({ token: first, password: NEW_PASSWORD })
        .expect(400);
    });

    it('should apply the registration password rules to the new password (422)', async () => {
      await t.http().post('/api/auth/forgot-password').send({ email: EMAIL });
      const token = t.mail.last('password-reset', EMAIL)?.token;

      await t.http().post('/api/auth/reset-password').send({ token, password: 'weak' }).expect(422);
    });
  });

  describe('email verification', () => {
    const jane = () => ({ name: 'Jane Doe', email: EMAIL, password: PASSWORD });

    it('should verify once with the emailed link and report emailVerified', async () => {
      await t.http().post('/api/auth/register').send(jane()).expect(201);
      const token = t.mail.last('verification', EMAIL)?.token;

      await t.http().post('/api/auth/verify-email').send({ token }).expect(200);

      const me = await t
        .http()
        .get('/api/users/me')
        .set('Cookie', await sessionFor(EMAIL))
        .expect(200);
      expect(
        (me.body as ApiSuccessResponse<{ user: { emailVerified: boolean } }>).data.user
          .emailVerified,
      ).toBe(true);
      // Already verified: idempotent.
      await t.http().post('/api/auth/verify-email').send({ token }).expect(200);
    });

    it('should reject an unknown token with 400', async () => {
      const res = await t.http().post('/api/auth/verify-email').send({ token: 'nope' }).expect(400);

      expect(res.body as ApiErrorResponse).toMatchObject({
        error: { code: 'INVALID_OR_EXPIRED_TOKEN' },
      });
    });

    it('should let an unverified user resend the link, and invalidate the old one', async () => {
      await t.http().post('/api/auth/register').send(jane()).expect(201);
      const first = t.mail.last('verification', EMAIL)?.token;

      await t
        .http()
        .post('/api/auth/resend-verification')
        .set('Cookie', await sessionFor(EMAIL))
        .expect(200);

      expect(t.mail.sent.filter((m) => m.kind === 'verification')).toHaveLength(2);
      await t.http().post('/api/auth/verify-email').send({ token: first }).expect(400);
    });

    it('should require login to resend', async () => {
      await t.http().post('/api/auth/resend-verification').expect(401);
    });
  });

  describe('GET /api/users (admin only)', () => {
    beforeEach(async () => {
      await t.createUser({ email: ADMIN, role: UserRole.ADMIN, verified: true });
      await t.createUser({ email: EMAIL, verified: true });
    });

    it('should answer 401 anonymously and 403 FORBIDDEN for a regular user', async () => {
      await t.http().get('/api/users').expect(401);

      const res = await t
        .http()
        .get('/api/users')
        .set('Cookie', await sessionFor(EMAIL))
        .expect(403);
      expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'FORBIDDEN' } });
    });

    it('should return a paginated list without password hashes for an admin', async () => {
      const res = await t
        .http()
        .get('/api/users?page=1&limit=1')
        .set('Cookie', await sessionFor(ADMIN))
        .expect(200);

      const { data } = res.body as ApiSuccessResponse<UsersPage>;
      expect(data.items).toHaveLength(1);
      expect(data.pagination).toEqual({ page: 1, limit: 1, total: 2, totalPages: 2 });
      expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);
    });

    it('should answer 422 for limit above 100', async () => {
      await t
        .http()
        .get('/api/users?limit=500')
        .set('Cookie', await sessionFor(ADMIN))
        .expect(422);
    });

    it('should answer 403 EMAIL_NOT_VERIFIED for an unverified admin', async () => {
      await t.reset();
      await t.createUser({ email: ADMIN, role: UserRole.ADMIN, verified: false });

      const res = await t
        .http()
        .get('/api/users')
        .set('Cookie', await sessionFor(ADMIN))
        .expect(403);

      expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'EMAIL_NOT_VERIFIED' } });
    });
  });
});
