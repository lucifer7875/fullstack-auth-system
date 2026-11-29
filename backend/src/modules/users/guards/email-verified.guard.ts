import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ErrorCode } from '../../../common/constants/error-codes';
import { RequestWithUser } from '../../../common/decorators/current-user.decorator';
import { UsersService } from '../users.service';

/**
 * Blocks routes for accounts whose email is not verified yet. Reads the flag from the database
 * (not the JWT) so verifying takes effect immediately instead of after the next token refresh.
 * Apply per route with `@UseGuards(EmailVerifiedGuard)`; it runs after the global auth guard.
 */
@Injectable()
export class EmailVerifiedGuard implements CanActivate {
  constructor(private readonly users: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user: authUser } = context.switchToHttp().getRequest<RequestWithUser>();
    const user = authUser ? await this.users.findById(authUser.id) : null;

    if (!user?.emailVerifiedAt) {
      throw new ForbiddenException({
        code: ErrorCode.EMAIL_NOT_VERIFIED,
        message: 'Please verify your email address to use this feature',
      });
    }
    return true;
  }
}
