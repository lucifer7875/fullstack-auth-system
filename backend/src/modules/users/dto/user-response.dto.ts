import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../common/constants/user-role';
import { User } from '../entities/user.entity';

/** The only shape in which a user leaves the API: no password hash, ever. */
export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Jane Doe' })
  name: string;

  @ApiProperty({ example: 'jane@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty({ description: 'Whether the email address has been verified' })
  emailVerified: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  static from(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerifiedAt !== null && user.emailVerifiedAt !== undefined,
      createdAt: user.createdAt,
    };
  }
}
