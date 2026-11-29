import { Throttle } from '@nestjs/throttler';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ErrorCode } from '../../common/constants/error-codes';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { REFRESH_COOKIE } from './auth.constants';
import { AccountTokensService } from './account-tokens.service';
import { AuthService, Session } from './auth.service';
import { CookieService } from './cookie.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto, VerifyEmailDto } from './dto/token.dto';
import type { ClientMeta } from './token.service';

const MAX_USER_AGENT_LENGTH = 255;
const FIFTEEN_MINUTES_MS = 15 * 60_000;
const ONE_HOUR_MS = 60 * 60_000;
const hourlyLimit = { default: { limit: 10, ttl: ONE_HOUR_MS } };

export interface UserEnvelope {
  user: UserResponseDto;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly accountTokens: AccountTokensService,
    private readonly cookies: CookieService,
  ) {}

  @Public()
  @Throttle(hourlyLimit)
  @Post('register')
  @ResponseMessage('Account created successfully')
  @ApiOperation({ summary: 'Create an account (does not log in)' })
  @ApiConflictResponse({ description: 'EMAIL_ALREADY_EXISTS' })
  @ApiUnprocessableEntityResponse({ description: 'VALIDATION_ERROR' })
  async register(@Body() dto: RegisterDto): Promise<UserEnvelope> {
    return { user: UserResponseDto.from(await this.auth.register(dto)) };
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: FIFTEEN_MINUTES_MS } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful')
  @ApiOperation({ summary: 'Log in; tokens are returned as httpOnly cookies' })
  @ApiUnauthorizedResponse({ description: 'INVALID_CREDENTIALS' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserEnvelope> {
    return this.withCookies(res, await this.auth.login(dto, clientMeta(req)));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Token refreshed')
  @ApiCookieAuth('refresh_token')
  @ApiOperation({ summary: 'Rotate the refresh token and issue a new access token' })
  @ApiUnauthorizedResponse({ description: 'UNAUTHENTICATED / INVALID_REFRESH_TOKEN' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserEnvelope> {
    const rawToken = readRefreshCookie(req);
    try {
      if (!rawToken) {
        throw new UnauthorizedException({
          code: ErrorCode.UNAUTHENTICATED,
          message: 'Please log in',
        });
      }
      return this.withCookies(res, await this.auth.refresh(rawToken, clientMeta(req)));
    } catch (error) {
      this.cookies.clearAuthCookies(res);
      throw error;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged out successfully')
  @ApiOperation({ summary: 'Revoke the refresh token and clear the auth cookies (idempotent)' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.auth.logout(readRefreshCookie(req));
    this.cookies.clearAuthCookies(res);
  }

  @Public()
  @Throttle(hourlyLimit)
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('If that email is registered, a reset link has been sent')
  @ApiOperation({ summary: 'Email a password reset link (same answer for unknown emails)' })
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<void> {
    await this.accountTokens.requestPasswordReset(dto.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Password updated, please log in')
  @ApiOperation({ summary: 'Set a new password with the emailed token (single use)' })
  @ApiBadRequestResponse({ description: 'INVALID_OR_EXPIRED_TOKEN' })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.accountTokens.resetPassword(dto.token, dto.password);
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Email verified')
  @ApiOperation({ summary: 'Verify the email address with the emailed token' })
  @ApiBadRequestResponse({ description: 'INVALID_OR_EXPIRED_TOKEN' })
  async verifyEmail(@Body() dto: VerifyEmailDto): Promise<void> {
    await this.accountTokens.verifyEmail(dto.token);
  }

  @Throttle(hourlyLimit)
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('If your email is not verified yet, a new link has been sent')
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'Send a new verification link to the logged-in user' })
  async resendVerification(@CurrentUser() user: AuthUser): Promise<void> {
    await this.accountTokens.resendVerification(user.id);
  }

  private withCookies(res: Response, session: Session): UserEnvelope {
    this.cookies.setAuthCookies(res, session);
    return { user: UserResponseDto.from(session.user) };
  }
}

function readRefreshCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  return cookies?.[REFRESH_COOKIE] || undefined;
}

function clientMeta(req: Request): ClientMeta {
  return {
    userAgent: req.headers['user-agent']?.slice(0, MAX_USER_AGENT_LENGTH) ?? null,
    ipAddress: req.ip ?? null,
  };
}
