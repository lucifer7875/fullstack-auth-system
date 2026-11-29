import { UserRole } from '../constants/user-role';

/** What the access-token guard attaches to `request.user`. */
export interface AuthUser {
  id: string;
  role: UserRole;
}
