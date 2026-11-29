import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { validationExceptionFactory } from './common/utils/validation-exception.factory';

export const API_PREFIX = 'api';

export interface AppSetupOptions {
  /** The only browser origin allowed by CORS (the web app). */
  clientOrigin: string;
  /** Read the client IP from `X-Forwarded-For` (only when behind a trusted reverse proxy). */
  trustProxy?: boolean;
}

/**
 * Cross-cutting HTTP configuration. Shared by `main.ts` and the e2e tests so tests exercise
 * exactly the pipes, filters and middleware that production runs.
 */
export function setupApp(
  app: INestApplication,
  { clientOrigin, trustProxy = false }: AppSetupOptions,
): void {
  app.setGlobalPrefix(API_PREFIX);
  if (trustProxy) (app as NestExpressApplication).set('trust proxy', 1);

  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin: clientOrigin, credentials: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformResponseInterceptor(app.get(Reflector)));
}
