import { ApiErrorResponse } from '../src/common/interfaces/api-response.interface';
import { PASSWORD, TestApp, createTestApp } from './helpers/create-test-app';

const EMAIL = 'jane@example.com';

describe('Login rate limiting (e2e)', () => {
  let t: TestApp;
  const login = (password: string, email = EMAIL) =>
    t.http().post('/api/auth/login').send({ email, password });

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(async () => {
    await t.reset();
    await t.createUser({ email: EMAIL });
  });
  afterAll(() => t.close());

  it('should lock the account for this client after 5 failures, even with the right password', async () => {
    for (let i = 0; i < 5; i += 1) await login('Wrong!Pass1').expect(401);

    const res = await login(PASSWORD).expect(429);

    expect(res.body as ApiErrorResponse).toMatchObject({ error: { code: 'TOO_MANY_REQUESTS' } });
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('should not lock other accounts from the same IP', async () => {
    await t.createUser({ email: 'other@example.com' });
    for (let i = 0; i < 5; i += 1) await login('Wrong!Pass1', 'locked@example.com').expect(401);

    await login(PASSWORD, 'other@example.com').expect(200);
  });

  it('should reset the failure counter after a successful login', async () => {
    const email = 'reset@example.com';
    await t.createUser({ email });
    for (let i = 0; i < 4; i += 1) await login('Wrong!Pass1', email).expect(401);
    await login(PASSWORD, email).expect(200);

    for (let i = 0; i < 4; i += 1) await login('Wrong!Pass1', email).expect(401);
    await login(PASSWORD, email).expect(200);
  });
});
