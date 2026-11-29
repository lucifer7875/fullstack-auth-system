import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsByteLength, IsString, Matches } from 'class-validator';

/** Password rules shared by registration and password reset. */
export const NewPassword = () =>
  applyDecorators(
    ApiProperty({
      example: 'Str0ng!Pass',
      description: '8–72 bytes, with an upper-case letter, a lower-case letter and a digit',
    }),
    IsString(),
    // bcrypt only uses the first 72 bytes, so a longer password would silently be truncated.
    IsByteLength(8, 72, { message: 'Password must be between 8 and 72 characters' }),
    Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message: 'Password must contain an upper-case letter, a lower-case letter and a digit',
    }),
  );
