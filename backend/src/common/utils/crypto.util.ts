import { createHash, randomBytes } from 'node:crypto';

/** Unguessable URL-safe token (default 32 bytes = 256 bits of entropy). */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

/**
 * SHA-256 hex digest (64 chars). Tokens are stored only in this form, so a database leak does
 * not hand out usable refresh / reset / verification tokens. SHA-256 (not bcrypt) is right here:
 * the inputs are high-entropy random values, not guessable passwords.
 */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
