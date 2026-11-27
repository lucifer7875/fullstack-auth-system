import { UnprocessableEntityException, ValidationError } from '@nestjs/common';
import { ErrorCode } from '../constants/error-codes';
import { ApiErrorDetail } from '../interfaces/api-response.interface';

/**
 * `ValidationPipe` exception factory: reports every invalid field at once (one entry per
 * field, nested fields as `parent.child`) with a 422 and the standard error code.
 */
export function validationExceptionFactory(
  errors: ValidationError[],
): UnprocessableEntityException {
  return new UnprocessableEntityException({
    code: ErrorCode.VALIDATION_ERROR,
    message: 'Some fields are invalid',
    details: flattenValidationErrors(errors),
  });
}

function flattenValidationErrors(errors: ValidationError[], parentPath = ''): ApiErrorDetail[] {
  return errors.flatMap((error) => {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    const [message] = Object.values(error.constraints ?? {});

    return [
      ...(message ? [{ field, message }] : []),
      ...flattenValidationErrors(error.children ?? [], field),
    ];
  });
}
