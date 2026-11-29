export const JWT_ISSUER = 'auth-backend';
export const JWT_AUDIENCE = 'auth-web';
export const JWT_ALGORITHM = 'HS256';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const SESSION_COOKIE = 'has_session';
/** The refresh cookie is only sent to /api/auth/* (refresh, logout): minimum exposure. */
export const REFRESH_COOKIE_PATH = '/api/auth';
