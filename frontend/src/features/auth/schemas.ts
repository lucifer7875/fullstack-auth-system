import { z } from 'zod';

/** Mirrors the backend DTO rules (`backend/requirement/user-registration.md`). */
const PASSWORD_MESSAGE = 'Password must be 8+ characters with upper-case, lower-case and a number';

const emailField = z
  .string()
  .trim()
  .max(255, 'Email must be at most 255 characters')
  .pipe(z.email('Enter a valid email address'));

export const newPasswordField = z
  .string()
  .min(8, PASSWORD_MESSAGE)
  .max(72, 'Password must be at most 72 characters')
  .regex(/[a-z]/, PASSWORD_MESSAGE)
  .regex(/[A-Z]/, PASSWORD_MESSAGE)
  .regex(/\d/, PASSWORD_MESSAGE);

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

const passwordsMatch = (value: { password: string; confirmPassword: string }) =>
  value.password === value.confirmPassword;
const MISMATCH = { message: 'Passwords do not match', path: ['confirmPassword'] };

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(passwordsMatch, MISMATCH);

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(passwordsMatch, MISMATCH);

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
