import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { UserRole } from '../../common/constants/user-role';
import { User } from './entities/user.entity';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  const repository = {
    create: jest.fn((value: Partial<User>) => value as User),
    save: jest.fn(),
    findOneBy: jest.fn(),
    findAndCount: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: getRepositoryToken(User), useValue: repository }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  describe('create', () => {
    it('should lower-case the email and default to an unverified "user"', async () => {
      repository.save.mockImplementation((user: User) => Promise.resolve(user));

      const user = await service.create({
        name: 'Jane',
        email: 'Jane@Example.com',
        passwordHash: 'h',
      });

      expect(user).toMatchObject({
        email: 'jane@example.com',
        role: UserRole.USER,
        emailVerifiedAt: null,
      });
    });

    it('should create an already verified account when asked to', async () => {
      repository.save.mockImplementation((user: User) => Promise.resolve(user));

      const user = await service.create({
        name: 'Admin',
        email: 'a@example.com',
        passwordHash: 'h',
        role: UserRole.ADMIN,
        emailVerified: true,
      });

      expect(user.emailVerifiedAt).toBeInstanceOf(Date);
    });

    it('should map a unique-index violation to 409 EMAIL_ALREADY_EXISTS', async () => {
      repository.save.mockRejectedValue(
        new QueryFailedError('INSERT', [], Object.assign(new Error('dup'), { code: '23505' })),
      );

      const result = service.create({ name: 'Jane', email: 'jane@example.com', passwordHash: 'h' });

      await expect(result).rejects.toBeInstanceOf(ConflictException);
      await expect(result).rejects.toMatchObject({
        response: { code: 'EMAIL_ALREADY_EXISTS' },
      });
    });

    it('should rethrow any other database error untouched', async () => {
      const failure = new Error('connection lost');
      repository.save.mockRejectedValue(failure);

      await expect(
        service.create({ name: 'Jane', email: 'jane@example.com', passwordHash: 'h' }),
      ).rejects.toBe(failure);
    });
  });

  describe('findByEmail', () => {
    it('should search with the normalised email', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await service.findByEmail('  JANE@example.com ');

      expect(repository.findOneBy).toHaveBeenCalledWith({ email: 'jane@example.com' });
    });
  });

  describe('list', () => {
    it('should translate page and limit into skip and take', async () => {
      repository.findAndCount.mockResolvedValue([[], 0]);

      await service.list(3, 20);

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 40, take: 20 }),
      );
    });
  });
});

describe('UserResponseDto.from', () => {
  const base = {
    id: 'id-1',
    name: 'Jane',
    email: 'jane@example.com',
    role: UserRole.USER,
    createdAt: new Date('2026-11-27T10:00:00Z'),
    passwordHash: 'secret-hash',
  } as User;

  it('should never expose the password hash', () => {
    const dto = UserResponseDto.from({ ...base, emailVerifiedAt: null });

    expect(JSON.stringify(dto)).not.toContain('secret-hash');
    expect(Object.keys(dto)).not.toContain('passwordHash');
  });

  it('should report emailVerified from emailVerifiedAt', () => {
    expect(UserResponseDto.from({ ...base, emailVerifiedAt: null }).emailVerified).toBe(false);
    expect(UserResponseDto.from({ ...base, emailVerifiedAt: new Date() }).emailVerified).toBe(true);
  });
});
