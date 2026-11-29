import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX, setupApp } from './app.setup';
import { AppModule } from './app.module';
import { NodeEnv } from './config/env.validation';
import type { EnvironmentVariables } from './config/env.validation';
import { setupSwagger } from './swagger.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

  setupApp(app, {
    clientOrigin: config.get('CLIENT_ORIGIN', { infer: true }),
    trustProxy: config.get('TRUST_PROXY', { infer: true }),
  });
  if (config.get('NODE_ENV', { infer: true }) !== NodeEnv.Production) {
    setupSwagger(app);
  }
  app.enableShutdownHooks();

  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  Logger.log(`API ready on http://localhost:${port}/${API_PREFIX}`, 'Bootstrap');
}

bootstrap().catch((error: unknown) => {
  Logger.error(
    'Failed to start the application',
    error instanceof Error ? error.stack : error,
    'Bootstrap',
  );
  process.exit(1);
});
