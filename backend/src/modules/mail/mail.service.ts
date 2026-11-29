/**
 * What the rest of the app may ask of the mail layer. An abstract class doubles as the Nest
 * injection token, so tests (and a future provider such as SES) can swap the implementation.
 * Implementations must never throw: a mail outage must not change an API response.
 */
export abstract class MailService {
  abstract sendVerificationEmail(to: string, link: string): Promise<void>;
  abstract sendPasswordResetEmail(to: string, link: string): Promise<void>;
}
