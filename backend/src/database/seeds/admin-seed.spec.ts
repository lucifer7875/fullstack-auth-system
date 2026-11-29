import { UserRole } from '../../common/constants/user-role';
import { User } from '../../modules/users/entities/user.entity';
import { seedAdmin } from './admin-seed';

describe('seedAdmin', () => {
  const repository = {
    findOneBy: jest.fn(),
    save: jest.fn((user: User) => Promise.resolve(user)),
    create: jest.fn((value: Partial<User>) => value as User),
  };

  beforeEach(() => jest.clearAllMocks());

  it('should skip when the credentials are not configured', async () => {
    await expect(seedAdmin(repository, { bcryptRounds: 4 })).resolves.toBe('skipped');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should not touch an existing account', async () => {
    repository.findOneBy.mockResolvedValue({ id: 'x' });

    const result = await seedAdmin(repository, {
      email: 'admin@example.com',
      password: 'Adm1nPassw0rd',
      bcryptRounds: 4,
    });

    expect(result).toBe('exists');
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should create a verified admin with a hashed password', async () => {
    repository.findOneBy.mockResolvedValue(null);

    const result = await seedAdmin(repository, {
      email: 'Admin@Example.com',
      password: 'Adm1nPassw0rd',
      bcryptRounds: 4,
    });

    expect(result).toBe('created');
    const saved = repository.save.mock.calls[0]?.[0];
    expect(saved).toMatchObject({ email: 'admin@example.com', role: UserRole.ADMIN });
    expect(saved?.emailVerifiedAt).toBeInstanceOf(Date);
    expect(saved?.passwordHash).toMatch(/^\$2b\$/);
  });
});
