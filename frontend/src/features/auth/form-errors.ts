import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';
import { GENERIC_ERROR_MESSAGE, getErrorMessage, parseApiError } from '@/lib/errors';

interface Options<T extends FieldValues> {
  setError: UseFormSetError<T>;
  /** Shows a form-level alert above the form. */
  setFormError: (message: string) => void;
  /** Field names this form actually has (unknown server fields fall back to the form alert). */
  fields: readonly FieldPath<T>[];
}

/**
 * Applies a failed submit to a form the same way everywhere: 422 `details` and a 409
 * duplicate email land on the matching input, everything else becomes one friendly alert.
 */
export function applyApiError<T extends FieldValues>(error: unknown, options: Options<T>): void {
  const { setError, setFormError, fields } = options;
  const { status, code, details } = parseApiError(error);

  if (code === 'EMAIL_ALREADY_EXISTS' && (fields as readonly string[]).includes('email')) {
    setError('email' as FieldPath<T>, { message: getErrorMessage(error) });
    return;
  }

  if (status === 422) {
    const unmapped: string[] = [];
    for (const detail of details) {
      const field = fields.find((name) => name === detail.field);
      if (field) setError(field, { message: detail.message });
      else unmapped.push(detail.message);
    }
    if (unmapped.length > 0 || details.length === 0) {
      setFormError(unmapped.join(' ') || GENERIC_ERROR_MESSAGE);
    }
    return;
  }

  setFormError(getErrorMessage(error));
}
