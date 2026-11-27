import { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { setupApp } from '../src/app.setup';
import {
  ApiErrorResponse,
  ApiSuccessResponse,
} from '../src/common/interfaces/api-response.interface';
import { HealthModule } from '../src/modules/health/health.module';
import { HealthStatus } from '../src/modules/health/health.controller';
import { setupSwagger } from '../src/swagger.setup';

const CLIENT_ORIGIN = 'http://localhost:3000';

/**
 * Smoke test for the HTTP foundation (prefix, envelopes, security headers, CORS, Swagger).
 * It deliberately uses HealthModule only, so it needs no database.
 */
describe('HTTP foundation (e2e)', () => {
  let app: INestApplication;
  // `getHttpServer()` is typed `any`; narrow it once instead of at every call site.
  const http = () => request(app.getHttpServer() as Server);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [HealthModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app, { clientOrigin: CLIENT_ORIGIN });
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health answers inside the standard success envelope', async () => {
    const res = await http().get('/api/health').expect(200);

    const body = res.body as ApiSuccessResponse<HealthStatus>;
    expect(body).toMatchObject({
      success: true,
      message: 'Service is healthy',
      data: { status: 'ok' },
    });
    expect(typeof body.data.uptime).toBe('number');
  });

  it('unknown routes answer inside the standard error envelope', async () => {
    const res = await http().get('/api/does-not-exist').expect(404);

    expect(res.body as ApiErrorResponse).toMatchObject({
      success: false,
      error: { code: 'NOT_FOUND' },
    });
  });

  it('is only mounted under the /api prefix', async () => {
    await http().get('/health').expect(404);
  });

  it('sets security headers and does not advertise the framework', async () => {
    const res = await http().get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('allows credentialed CORS for the client origin and never echoes another origin', async () => {
    const allowed = await http().get('/api/health').set('Origin', CLIENT_ORIGIN);
    const foreign = await http().get('/api/health').set('Origin', 'http://evil.example');

    expect(allowed.headers['access-control-allow-origin']).toBe(CLIENT_ORIGIN);
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
    // With a single configured origin the header always names that origin, so browsers
    // reject any page served from elsewhere; what matters is that it is never reflected.
    expect(foreign.headers['access-control-allow-origin']).toBe(CLIENT_ORIGIN);
  });

  it('rejects malformed JSON with a 400 in the standard envelope', async () => {
    const res = await http()
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":')
      .expect(400);

    expect(res.body as ApiErrorResponse).toMatchObject({
      success: false,
      error: { code: 'BAD_REQUEST' },
    });
  });

  it('serves the OpenAPI document and Swagger UI', async () => {
    const spec = await http().get('/api/docs-json').expect(200);
    const document = spec.body as { openapi: string; paths: Record<string, unknown> };

    expect(document.openapi).toMatch(/^3\./);
    expect(document.paths).toHaveProperty('/api/health');

    await http().get('/api/docs').expect(200);
  });
});
