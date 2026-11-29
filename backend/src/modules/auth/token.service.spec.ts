import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { UserRole } from '../../common/constants/user-role';
import { sha256 } from '../../common/utils/crypto.util';
import { RefreshToken } from './entities/refresh-token.entity';
import { TokenService } from './token.service';

const meta = { userAgent: null, ipAddress: null };
const SECRET = 'unit-test-secret-that-is-long-enough-0123456789';

describe('TokenService', () => {
  let service: TokenService;
  let jwt: JwtService;
  const manager = {
    findOne: jest.fn(),
    update: jest.fn(),
    create: jest.fn((_entity: unknown, value: object) => ({ ...value })),
    save: jest.fn((value: object) => Promise.resolve({ id: 'new-id', ...value })),
    getRepository: jest.fn(),
  };
  const dataSource = {
    manager,
    transaction: jest.fn((work: (m: typeof manager) => Promise<unknown>) => work(manager)),
  };
  const repository = { update: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    manager.getRepository.mockReturnValue(repository);
    const moduleRef = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: JwtService,
          useValue: new JwtService({
            secret: SECRET,
            signOptions: {
              algorithm: 'HS256',
              issuer: 'auth-backend',
              audience: 'auth-web',
              expiresIn: 900,
            },
          }),
        },
        { provide: ConfigService, useValue: { get: () => 7 } },
        { provide: DataSource, useValue: dataSource },
        { provide: getRepositoryToken(RefreshToken), useValue: repository },
      ],
    }).compile();
    service = moduleRef.get(TokenService);
    jwt = moduleRef.get(JwtService);
  });

  describe('access tokens', () => {
    it('should round-trip the id and role', async () => {
      const token = await service.signAccessToken({ id: 'u1', role: UserRole.ADMIN });

      await expect(service.verifyAccessToken(token)).resolves.toEqual({
        id: 'u1',
        role: UserRole.ADMIN,
      });
    });

    it('should reject a token signed with another algorithm', async () => {
      const forged = await jwt.signAsync({ sub: 'u1', role: 'admin' }, { algorithm: 'HS512' });

      await expect(service.verifyAccessToken(forged)).rejects.toThrow();
    });

    it('should reject an unsigned (alg none) token', async () => {
      const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
      const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 'u1', role: 'admin' })}.`;

      await expect(service.verifyAccessToken(none)).rejects.toThrow();
    });

    it('should reject a token with an unknown role claim', async () => {
      const token = await jwt.signAsync({ sub: 'u1', role: 'superuser' });

      await expect(service.verifyAccessToken(token)).rejects.toThrow(/Malformed/);
    });

    it('should report expiry as TokenExpiredError', async () => {
      const expired = await jwt.signAsync({ sub: 'u1', role: 'user' }, { expiresIn: -10 });

      await expect(service.verifyAccessToken(expired)).rejects.toMatchObject({
        name: 'TokenExpiredError',
      });
    });
  });

  describe('rotateRefreshToken', () => {
    const live = (over: object = {}) => ({
      id: 'old-id',
      userId: 'u1',
      revokedAt: null,
      replacedById: null,
      expiresAt: new Date(Date.now() + 60_000),
      ...over,
    });

    it('should revoke the old token, link its replacement and return a new raw token', async () => {
      manager.findOne.mockResolvedValue(live());

      const result = await service.rotateRefreshToken('raw-old', meta);

      expect(result).toMatchObject({ status: 'ok', userId: 'u1' });
      expect(manager.findOne).toHaveBeenCalledWith(
        RefreshToken,
        expect.objectContaining({ where: { tokenHash: sha256('raw-old') } }),
      );
      expect(manager.update).toHaveBeenCalledWith(
        RefreshToken,
        { id: 'old-id' },
        expect.objectContaining({ replacedById: 'new-id', revokedAt: expect.any(Date) as Date }),
      );
      const saved = manager.save.mock.calls[0]?.[0] as { tokenHash: string };
      const raw = (result as { token: string }).token;
      expect(saved.tokenHash).toBe(sha256(raw));
      expect(saved.tokenHash).not.toBe(raw);
    });

    it('should treat an unknown token as invalid', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(service.rotateRefreshToken('x', meta)).resolves.toEqual({ status: 'invalid' });
    });

    it('should treat an expired token as invalid', async () => {
      manager.findOne.mockResolvedValue(live({ expiresAt: new Date(Date.now() - 1) }));

      await expect(service.rotateRefreshToken('x', meta)).resolves.toEqual({ status: 'invalid' });
      expect(manager.save).not.toHaveBeenCalled();
    });

    it('should treat a token revoked by logout as invalid without revoking others', async () => {
      manager.findOne.mockResolvedValue(live({ revokedAt: new Date() }));

      await expect(service.rotateRefreshToken('x', meta)).resolves.toEqual({ status: 'invalid' });
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('should revoke every active token of the user when a rotated token is reused', async () => {
      manager.findOne.mockResolvedValue(live({ revokedAt: new Date(), replacedById: 'newer' }));

      const result = await service.rotateRefreshToken('stolen', meta);

      expect(result).toEqual({ status: 'reuse', userId: 'u1' });
      expect(repository.update).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'u1' }),
        expect.objectContaining({ revokedAt: expect.any(Date) as Date }),
      );
    });
  });
});
