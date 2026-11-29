import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, QueryFailedError, Repository } from 'typeorm';
import { ErrorCode } from '../../common/constants/error-codes';
import { UserRole } from '../../common/constants/user-role';
import { normalizeEmail } from '../../common/utils/password.util';
import { User } from './entities/user.entity';

const PG_UNIQUE_VIOLATION = '23505';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
  /** Admin seeding creates accounts that are already verified. */
  emailVerified?: boolean;
}

export interface UserPage {
  items: User[];
  total: number;
}

/**
 * Owns the `users` table. Other modules (Auth) use this service and never the repository, so
 * the `passwordHash` column can only be read through `findByEmailWithPassword`.
 */
@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async create(input: CreateUserInput): Promise<User> {
    const user = this.users.create({
      name: input.name,
      email: normalizeEmail(input.email),
      passwordHash: input.passwordHash,
      role: input.role ?? UserRole.USER,
      emailVerifiedAt: input.emailVerified ? new Date() : null,
    });

    try {
      return await this.users.save(user);
    } catch (error) {
      // Two simultaneous registrations can both pass a "does it exist" check; the unique
      // index is the real guard, so translate its violation instead of leaking a 500.
      if (isUniqueViolation(error)) {
        throw new ConflictException({
          code: ErrorCode.EMAIL_ALREADY_EXISTS,
          message: 'An account with this email already exists',
        });
      }
      throw error;
    }
  }

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email: normalizeEmail(email) });
  }

  /** Login only: explicitly selects the hidden `passwordHash` column. */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: normalizeEmail(email) })
      .getOne();
  }

  async markEmailVerified(userId: string): Promise<void> {
    await this.users.update({ id: userId }, { emailVerifiedAt: new Date() });
  }

  /** Accepts a transaction `manager` so a password reset can commit atomically with its token. */
  async updatePassword(
    userId: string,
    passwordHash: string,
    manager?: EntityManager,
  ): Promise<void> {
    const repository = manager ? manager.getRepository(User) : this.users;
    await repository.update({ id: userId }, { passwordHash });
  }

  async list(page: number, limit: number): Promise<UserPage> {
    const [items, total] = await this.users.findAndCount({
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total };
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const driverError = error.driverError as { code?: string } | undefined;
  return driverError?.code === PG_UNIQUE_VIOLATION;
}
