import { isAxiosError } from 'axios';
import type { ApiError, ApiErrorDetail } from '@/types/api';

export const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

/** The parts of a failed API call the UI cares about, already narrowed from `unknown`. */
export interface ParsedApiError {
  status: number | undefined;
  /** Stable machine-readable code; `undefined` for network errors and unexpected bodies. */
  code: string | undefined;
  details: ApiErrorDetail[];
  /** Seconds from the `Retry-After` header, when the server sent one. */
  retryAfterSeconds: number | undefined;
}

const MESSAGE_BY_CODE: Readonly<Record<string, string>> = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
  FORBIDDEN: "You don't have permission to do that.",
  EMAIL_NOT_VERIFIED: 'Please verify your email to access this page.',
  TOO_MANY_REQUESTS: 'Too many attempts. Please try again later.',
  INVALID_OR_EXPIRED_TOKEN: 'This link is invalid or has expired.',
  VALIDATION_ERROR: 'Some fields are invalid. Please check and try again.',
};

function isApiErrorBody(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) return false;
  const error = (value as { error?: unknown }).error;
  return (
    typeof error === 'object' &&
    error !== null &&
    typeof (error as ApiError['error']).code === 'string'
  );
}

function readRetryAfter(header: unknown): number | undefined {
  if (typeof header !== 'string') return undefined;
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : undefined;
}

export function parseApiError(error: unknown): ParsedApiError {
  if (!isAxiosError(error)) {
    return { status: undefined, code: undefined, details: [], retryAfterSeconds: undefined };
  }

  const body: unknown = error.response?.data;
  const apiError = isApiErrorBody(body) ? body.error : undefined;

  return {
    status: error.response?.status,
    code: apiError?.code,
    details: Array.isArray(apiError?.details) ? apiError.details : [],
    retryAfterSeconds: readRetryAfter(error.response?.headers?.['retry-after']),
  };
}

/** "15 minutes" / "1 minute" / "30 seconds" — rounded up so we never promise too early. */
export function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}

/** Maps any thrown value to a message that is safe and friendly to show to a user. */
export function getErrorMessage(error: unknown): string {
  const { code, retryAfterSeconds } = parseApiError(error);

  if (code === 'TOO_MANY_REQUESTS' && retryAfterSeconds !== undefined) {
    return `Too many attempts. Please try again in ${formatWait(retryAfterSeconds)}.`;
  }
  return (code && MESSAGE_BY_CODE[code]) || GENERIC_ERROR_MESSAGE;
}

export const isErrorCode = (error: unknown, code: string): boolean =>
  parseApiError(error).code === code;
