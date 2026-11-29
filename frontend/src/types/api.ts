/** Response envelopes returned by the backend. Keep in sync with the API's response shape. */

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiError {
  success: false;
  error: {
    /** Stable machine-readable code (e.g. `INVALID_CREDENTIALS`); switch on this, not on `message`. */
    code: string;
    message: string;
    /** Present for validation errors (422) only. */
    details?: ApiErrorDetail[];
  };
}

export type UserRole = 'user' | 'admin';

/** Safe user fields returned by the API (never a password hash or token). */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  /** ISO-8601 UTC. */
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}
