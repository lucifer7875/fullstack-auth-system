import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { Server } from 'node:http';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { setupApp } from '../../src/app.setup';
import { UserRole } from '../../src/common/constants/user-role';
import { hashPassword } from '../../src/common/utils/password.util';
import { MailService } from '../../src/modules/mail/mail.service';
import { UsersService } from '../../src/modules/users/users.service';

export const CLIENT_ORIGIN = 'http://localhost:3000';
export const PASSWORD = 'Str0ng!Pass';

export interface SentMail {
  kind: 'verification' | 'password-reset';
  to: string;
  link: string;
  /** The raw token taken from the link, exactly as the user would receive it. */
  token: string;
}

/** Records mail instead of sending it, so specs can follow the emailed links. */
export class RecordingMailService extends MailService {
  readonly sent: SentMail[] = [];

  sendVerificationEmail(to: string, link: string): Promise<void> {
    return this.record('verification', to, link);
  }

  sendPasswordResetEmail(to: string, link: string): Promise<void> {
    return this.record('password-reset', to, link);
  }

  last(kind: SentMail['kind'], to: string): SentMail | undefined {
    return [...this.sent].reverse().find((mail) => mail.kind === kind && mail.to === to);
  }

  private record(kind: SentMail['kind'], to: string, link: string): Promise<void> {
    this.sent.push({ kind, to, link, token: new URL(link).searchParams.get('token') ?? '' });
    return Promise.resolve();
  }
}

export interface TestApp {
  app: INestApplication;
  mail: RecordingMailService;
  dataSource: DataSource;
  http: () => ReturnType<typeof request>;
  reset: () => Promise<void>;
  createUser: (input: { email: string; role?: UserRole; verified?: boolean }) => Promise<void>;
  close: () => Promise<void>;
}

export async function createTestApp(): Promise<TestApp> {
  const mail = new RecordingMailService();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue(mail)
    .compile();
  const app = moduleRef.createNestApplication();
  setupApp(app, { clientOrigin: CLIENT_ORIGIN });
  await app.init();

  const dataSource = app.get(DataSource);
  const users = app.get(UsersService);

  return {
    app,
    mail,
    dataSource,
    http: () => request(app.getHttpServer() as Server),
    reset: async () => {
      // CASCADE also empties refresh_tokens and the one-time token tables.
      await dataSource.query('TRUNCATE TABLE "users" CASCADE');
      mail.sent.length = 0;
    },
    createUser: async ({ email, role = UserRole.USER, verified = true }) => {
      await users.create({
        name: 'Test User',
        email,
        passwordHash: await hashPassword(PASSWORD, 4),
        role,
        emailVerified: verified,
      });
    },
    close: () => app.close(),
  };
}

/** Parses `Set-Cookie` response headers into `{ name: value }` (empty value = cleared). */
export function cookiesFrom(res: { headers: Record<string, unknown> }): Record<string, string> {
  const raw = res.headers['set-cookie'];
  const list = Array.isArray(raw) ? (raw as string[]) : [];
  return Object.fromEntries(
    list.map((line) => {
      const [pair = ''] = line.split(';');
      const index = pair.indexOf('=');
      return [pair.slice(0, index), pair.slice(index + 1)];
    }),
  );
}

export const rawSetCookie = (res: { headers: Record<string, unknown> }, name: string): string =>
  ((res.headers['set-cookie'] as string[] | undefined) ?? []).find((c) =>
    c.startsWith(`${name}=`),
  ) ?? '';

export const cookieHeader = (jar: Record<string, string>): string =>
  Object.entries(jar)
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
