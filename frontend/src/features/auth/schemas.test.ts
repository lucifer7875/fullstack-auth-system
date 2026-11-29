import { loginSchema, registerSchema } from '@/features/auth/schemas';

const valid = {
  name: 'Jane Doe',
  email: 'Jane@Example.com ',
  password: 'Str0ngPass',
  confirmPassword: 'Str0ngPass',
};

describe('registerSchema', () => {
  it('accepts valid input and trims the email', () => {
    expect(registerSchema.parse(valid).email).toBe('Jane@Example.com');
  });

  it.each([
    ['too short', 'Aa1'],
    ['no digit', 'Password'],
    ['no upper-case', 'password1'],
    ['no lower-case', 'PASSWORD1'],
    ['over 72 characters', `Aa1${'x'.repeat(70)}`],
  ])('rejects a password that is %s', (_label, password) => {
    expect(
      registerSchema.safeParse({ ...valid, password, confirmPassword: password }).success,
    ).toBe(false);
  });

  it('requires the confirmation to match', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'Different1' });

    expect(result.error?.issues[0]).toMatchObject({
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  });
});

describe('loginSchema', () => {
  it('does not apply strength rules to an existing password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });
});
