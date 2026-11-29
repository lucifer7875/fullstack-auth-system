import { Controller, Get, Query, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ErrorCode } from '../../common/constants/error-codes';
import { UserRole } from '../../common/constants/user-role';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { EmailVerifiedGuard } from './guards/email-verified.guard';
import { UsersService } from './users.service';

export interface UserListResponse {
  items: UserResponseDto[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

@ApiTags('Users')
@ApiCookieAuth('access_token')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @ResponseMessage('Profile fetched')
  @ApiOperation({ summary: 'Profile of the logged-in user' })
  async getMe(@CurrentUser() authUser: AuthUser): Promise<{ user: UserResponseDto }> {
    const user = await this.users.findById(authUser.id);
    if (!user) {
      // The token is valid but the account was deleted since it was issued.
      throw new UnauthorizedException({
        code: ErrorCode.UNAUTHENTICATED,
        message: 'Please log in',
      });
    }
    return { user: UserResponseDto.from(user) };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(EmailVerifiedGuard)
  @ResponseMessage('Users fetched')
  @ApiOperation({ summary: 'List all users (admin only, email must be verified)' })
  async list(@Query() query: ListUsersQueryDto): Promise<UserListResponse> {
    const { items, total } = await this.users.list(query.page, query.limit);
    return {
      items: items.map((user) => UserResponseDto.from(user)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }
}
