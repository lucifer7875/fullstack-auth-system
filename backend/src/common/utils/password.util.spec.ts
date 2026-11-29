import { hashPassword, normalizeEmail, verifyPassword } from './password.util';

describe('password.util', () => {
  it('should store a bcrypt hash that verifies only the right password', async () => {
    const hash = await hashPassword('Str0ng!Pass', 4);

    expect(hash).toMatch(/^\$2b\$04\$/);
    await expect(verifyPassword('Str0ng!Pass', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong', hash)).resolves.toBe(false);
  });

  it('should trim and lower-case emails', () => {
    expect(normalizeEmail('  Jane@Example.COM ')).toBe('jane@example.com');
  });
});
