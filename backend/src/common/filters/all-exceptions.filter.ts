import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ErrorCode } from '../constants/error-codes';
import { ApiErrorDetail, ApiErrorResponse } from '../interfaces/api-response.interface';

const GENERIC_SERVER_MESSAGE = 'Internal server error';

const DEFAULT_CODE_BY_STATUS: Readonly<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHENTICATED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
  [HttpStatus.PAYLOAD_TOO_LARGE]: ErrorCode.PAYLOAD_TOO_LARGE,
  [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorCode.VALIDATION_ERROR,
  [HttpStatus.TOO_MANY_REQUESTS]: ErrorCode.TOO_MANY_REQUESTS,
};

interface NormalizedError {
  status: number;
  body: ApiErrorResponse;
  /** Seconds, sent as the `Retry-After` header (429 responses). */
  retryAfter?: number;
}

/**
 * Last line of defence: turns *every* thrown value into the standard error envelope.
 * Server-side (5xx) failures are logged in full but never leak details to the client.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const { status, body, retryAfter } = this.normalize(exception);

    if (isServerError(status)) {
      this.logger.error(
        `${request.method} ${request.url} failed with ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    if (retryAfter !== undefined) response.setHeader('Retry-After', String(retryAfter));
    response.status(status).json(body);
  }

  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    // Errors raised by the body parser (malformed JSON, payload too large) are plain
    // http-errors, not Nest exceptions, but still carry a 4xx status.
    const status = readClientErrorStatus(exception);
    if (status !== undefined) {
      return this.build(
        status,
        DEFAULT_CODE_BY_STATUS[status] ?? ErrorCode.BAD_REQUEST,
        'Bad request',
      );
    }

    return this.build(
      HttpStatus.INTERNAL_SERVER_ERROR,
      ErrorCode.INTERNAL_ERROR,
      GENERIC_SERVER_MESSAGE,
    );
  }

  private fromHttpException(exception: HttpException): NormalizedError {
    const status = exception.getStatus();
    if (isServerError(status)) {
      return this.build(status, ErrorCode.INTERNAL_ERROR, GENERIC_SERVER_MESSAGE);
    }

    const payload = exception.getResponse();
    const fields = isRecord(payload) ? payload : { message: payload };

    return this.build(
      status,
      typeof fields.code === 'string'
        ? fields.code
        : (DEFAULT_CODE_BY_STATUS[status] ?? ErrorCode.BAD_REQUEST),
      toMessage(fields.message) ?? exception.message,
      {
        details: Array.isArray(fields.details) ? (fields.details as ApiErrorDetail[]) : undefined,
        retryAfter: typeof fields.retryAfter === 'number' ? fields.retryAfter : undefined,
      },
    );
  }

  private build(
    status: number,
    code: string,
    message: string,
    { details, retryAfter }: { details?: ApiErrorDetail[]; retryAfter?: number } = {},
  ): NormalizedError {
    return {
      status,
      body: { success: false, error: { code, message, ...(details && { details }) } },
      ...(retryAfter !== undefined && { retryAfter }),
    };
  }
}

const isServerError = (status: number): boolean => status >= 500;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Nest's built-in exceptions put validation messages in an array; join them for display. */
function toMessage(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join('; ');
  return undefined;
}

function readClientErrorStatus(exception: unknown): number | undefined {
  if (!isRecord(exception)) return undefined;
  const { status } = exception;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}
