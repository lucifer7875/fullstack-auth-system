import './helpers/enable-rate-limit';
import { TestApp, createTestApp } from './helpers/create-test-app';

describe('Request throttling (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await t.reset();
  });

  afterAll(async () => {
    await t.reset();
    await t.close();
    delete process.env.RATE_LIMIT_ENABLED;
  });

  it('should answer 429 with Retry-After after 10 registrations per hour from one IP', async () => {
    const statuses: number[] = [];
    let retryAfter: unknown;
    for (let i = 0; i < 11; i += 1) {
      const res = await t
        .http()
        .post('/api/auth/register')
        .send({ name: 'Throttle Test', email: `t${i}@example.com`, password: 'Str0ng!Pass' });
      statuses.push(res.status);
      retryAfter = res.headers['retry-after'] ?? retryAfter;
    }

    expect(statuses.slice(0, 10).every((status) => status === 201)).toBe(true);
    expect(statuses[10]).toBe(429);
    expect(retryAfter).toBeDefined();
  });
});
