import { UserRole } from '../../common/constants/user-role';
import { hashPassword, normalizeEmail } from '../../common/utils/password.util';
import { User } from '../../modules/users/entities/user.entity';

export interface AdminSeedInput {
  email?: string;
  password?: string;
  bcryptRounds: number;
}

/** The slice of `Repository<User>` the seed needs (keeps it trivially mockable). */
export interface AdminSeedRepository {
  findOneBy: (where: { email: string }) => Promise<User | null>;
  create: (input: Partial<User>) => User;
  save: (user: User) => Promise<User>;
}

export type SeedResult = 'created' | 'exists' | 'skipped';

/**
 * Creates the admin account described by SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD, already
 * email-verified. Idempotent: an existing account is never modified, so re-running is safe.
 */
export async function seedAdmin(
  users: AdminSeedRepository,
  input: AdminSeedInput,
): Promise<SeedResult> {
  if (!input.email || !input.password) return 'skipped';

  const email = normalizeEmail(input.email);
  if (await users.findOneBy({ email })) return 'exists';

  await users.save(
    users.create({
      name: 'Administrator',
      email,
      passwordHash: await hashPassword(input.password, input.bcryptRounds),
      role: UserRole.ADMIN,
      emailVerifiedAt: new Date(),
    }),
  );
  return 'created';
}
