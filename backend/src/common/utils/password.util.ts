import { compare, hash } from 'bcrypt';

export const hashPassword = (plain: string, rounds: number): Promise<string> => hash(plain, rounds);

export const verifyPassword = (plain: string, passwordHash: string): Promise<boolean> =>
  compare(plain, passwordHash);

/** Lower-cases and trims an email so uniqueness checks are case-insensitive. */
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();
