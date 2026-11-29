# Mail (SMTP)

Updated: 2026-11-29

## Overview
Sends the verification and password-reset emails through a real SMTP server (nodemailer).

## Why
Users must receive the links. The specs said "mock"; real SMTP was chosen instead. Specs: `requirement/bonus-{password-reset,email-verification}.md`.

## How it works
- `MailService` is an abstract class (injection token); `SmtpMailService` implements it. Tests replace it with a recorder.
- Sending never throws: failures are logged without the message body (which holds a secret link), so a mail outage cannot change an API response.
- Links are built from `APP_URL`: `/verify-email?token=…` and `/reset-password?token=…`.

## Configuration
`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_TLS_REJECT_UNAUTHORIZED` (default true), `SMTP_USER`, `SMTP_PASSWORD` (empty = no auth), `MAIL_FROM`, `APP_URL`.

## Files
`src/modules/mail/{mail.module.ts,mail.service.ts,smtp-mail.service.ts}`

## Security
Credentials come only from env; nothing secret is logged.

## Testing
`RecordingMailService` in `test/helpers/create-test-app.ts`.

## Limitations
No retry or queue; `TODO:` confirm the TLS mode of the target relay (`SMTP_SECURE`). Delivery to the configured SMTP server is not verified (see the project notes).

## Changelog
- 2026-11-29: first version.
