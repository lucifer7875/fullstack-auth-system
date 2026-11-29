import { Logger } from '@nestjs/common';
import { User } from '../../modules/users/entities/user.entity';
import dataSource from '../data-source';
import { SeedResult, seedAdmin } from './admin-seed';

const MESSAGES: Record<SeedResult, string> = {
  created: 'Admin account created',
  exists: 'Admin account already exists, nothing to do',
  skipped: 'SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set, nothing to do',
};

/** CLI entry point: `npm run seed`. Runs outside Nest, so it reads the validated env directly. */
async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const result = await seedAdmin(dataSource.getRepository(User), {
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 12),
    });
    new Logger('SeedAdmin').log(MESSAGES[result]);
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  new Logger('SeedAdmin').error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
