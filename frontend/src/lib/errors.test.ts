import { axiosError } from '@/test-utils/axios-error';
import { formatWait, getErrorMessage, parseApiError } from '@/lib/errors';

describe('getErrorMessage', () => {
  it.each([
    ['INVALID_CREDENTIALS', 401, 'Invalid email or password'],
    ['EMAIL_ALREADY_EXISTS', 409, 'An account with this email already exists.'],
    ['FORBIDDEN', 403, "You don't have permission to do that."],
    ['EMAIL_NOT_VERIFIED', 403, 'Please verify your email to access this page.'],
    ['TOO_MANY_REQUESTS', 429, 'Too many attempts. Please try again later.'],
    ['INVALID_OR_EXPIRED_TOKEN', 400, 'This link is invalid or has expired.'],
  ])('maps %s to its friendly message', (code, status, message) => {
    expect(getErrorMessage(axiosError(status, code))).toBe(message);
  });

  it('never shows raw server text for unknown codes, 500s or network errors', () => {
    expect(getErrorMessage(axiosError(500, 'INTERNAL_ERROR'))).toBe(
      'Something went wrong. Please try again.',
    );
    expect(getErrorMessage(new Error('socket hang up'))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('turns Retry-After into a wait time for rate-limit errors', () => {
    const error = axiosError(429, 'TOO_MANY_REQUESTS', { headers: { 'retry-after': '900' } });

    expect(getErrorMessage(error)).toBe('Too many attempts. Please try again in 15 minutes.');
  });
});

describe('parseApiError', () => {
  it('returns status, code and validation details', () => {
    const details = [{ field: 'email', message: 'Must be a valid email address' }];

    expect(parseApiError(axiosError(422, 'VALIDATION_ERROR', { details }))).toMatchObject({
      status: 422,
      code: 'VALIDATION_ERROR',
      details,
    });
  });

  it('ignores a Retry-After header that is not a positive number', () => {
    const error = axiosError(429, 'TOO_MANY_REQUESTS', { headers: { 'retry-after': 'soon' } });

    expect(parseApiError(error).retryAfterSeconds).toBeUndefined();
  });
});

describe('formatWait', () => {
  it('rounds up to whole minutes and pluralises', () => {
    expect(formatWait(30)).toBe('30 seconds');
    expect(formatWait(1)).toBe('1 second');
    expect(formatWait(61)).toBe('2 minutes');
    expect(formatWait(60)).toBe('1 minute');
  });
});
