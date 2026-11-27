import {
  ArgumentsHost,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ErrorCode } from '../constants/error-codes';
import { AllExceptionsFilter } from './all-exceptions.filter';

function createHost() {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ method: 'GET', url: '/api/test' }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;

  return { host, status, json };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();
  let loggerError: jest.SpyInstance;

  beforeEach(() => {
    loggerError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => jest.restoreAllMocks());

  it('maps a Nest exception to the standard error envelope', () => {
    const { host, status, json } = createHost();

    filter.catch(new NotFoundException('Cannot GET /api/nope'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.NOT_FOUND, message: 'Cannot GET /api/nope' },
    });
  });

  it('keeps a custom code and details supplied by the exception', () => {
    const { host, status, json } = createHost();
    const details = [{ field: 'email', message: 'Must be a valid email address' }];

    filter.catch(
      new UnprocessableEntityException({
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Some fields are invalid',
        details,
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(422);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.VALIDATION_ERROR, message: 'Some fields are invalid', details },
    });
  });

  it('lets a service override the default code for its status', () => {
    const { host, json } = createHost();

    filter.catch(
      new ConflictException({ code: ErrorCode.EMAIL_ALREADY_EXISTS, message: 'Email taken' }),
      host,
    );

    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.EMAIL_ALREADY_EXISTS, message: 'Email taken' },
    });
  });

  it('joins array messages produced by Nest built-ins', () => {
    const { host, json } = createHost();

    filter.catch(new BadRequestException(['a is required', 'b is required']), host);

    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.BAD_REQUEST, message: 'a is required; b is required' },
    });
  });

  it('treats body-parser errors (plain http-errors) as 400s', () => {
    const { host, status, json } = createHost();
    const parseError = Object.assign(new SyntaxError('Unexpected token } in JSON'), {
      status: 400,
      type: 'entity.parse.failed',
    });

    filter.catch(parseError, host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.BAD_REQUEST, message: 'Bad request' },
    });
  });

  it('never leaks internals of an unexpected error and logs it instead', () => {
    const { host, status, json } = createHost();

    filter.catch(new Error('SELECT * FROM users failed: connection refused'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.INTERNAL_ERROR, message: 'Internal server error' },
    });
    expect(loggerError).toHaveBeenCalledTimes(1);
  });

  it('hides the message of deliberate 5xx exceptions too', () => {
    const { host, json } = createHost();

    filter.catch(new InternalServerErrorException('db password is hunter2'), host);

    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { code: ErrorCode.INTERNAL_ERROR, message: 'Internal server error' },
    });
  });

  it('handles non-Error throwables', () => {
    const { host, status } = createHost();

    filter.catch('boom', host);

    expect(status).toHaveBeenCalledWith(500);
  });
});
