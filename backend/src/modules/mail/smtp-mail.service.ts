import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import type { EnvironmentVariables } from '../../config/env.validation';
import { MailService } from './mail.service';

interface Message {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends real mail through the SMTP server configured by the `SMTP_*` / `MAIL_FROM` env vars. */
@Injectable()
export class SmtpMailService extends MailService {
  private readonly logger = new Logger(SmtpMailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    super();
    const user = config.get('SMTP_USER', { infer: true });
    const pass = config.get('SMTP_PASSWORD', { infer: true });
    this.from = config.get('MAIL_FROM', { infer: true });
    this.transporter = createTransport({
      host: config.get('SMTP_HOST', { infer: true }),
      port: config.get('SMTP_PORT', { infer: true }),
      secure: config.get('SMTP_SECURE', { infer: true }),
      tls: { rejectUnauthorized: config.get('SMTP_TLS_REJECT_UNAUTHORIZED', { infer: true }) },
      auth: user && pass ? { user, pass } : undefined,
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }

  sendVerificationEmail(to: string, link: string): Promise<void> {
    return this.send({
      to,
      subject: 'Verify your email address',
      text: `Welcome! Confirm your email address by opening this link (valid for 24 hours):\n\n${link}\n\nIf you did not create an account, you can ignore this message.`,
      html: `<p>Welcome! Confirm your email address (link valid for 24 hours):</p><p><a href="${link}">Verify my email</a></p><p>If you did not create an account, you can ignore this message.</p>`,
    });
  }

  sendPasswordResetEmail(to: string, link: string): Promise<void> {
    return this.send({
      to,
      subject: 'Reset your password',
      text: `We received a request to reset your password. Open this link within 30 minutes:\n\n${link}\n\nIf you did not ask for this, you can ignore this message.`,
      html: `<p>We received a request to reset your password. The link is valid for 30 minutes:</p><p><a href="${link}">Reset my password</a></p><p>If you did not ask for this, you can ignore this message.</p>`,
    });
  }

  private async send(message: Message): Promise<void> {
    try {
      await this.transporter.sendMail({ from: this.from, ...message });
    } catch (error) {
      // Log the reason only: the message body contains a secret link.
      this.logger.error(
        `Could not send "${message.subject}" email: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }
  }
}
