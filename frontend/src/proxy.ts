import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'has_session';
const PUBLIC_ONLY_PATHS = ['/login', '/register'];

/**
 * Optimistic route protection that runs before a page renders. It only checks that the
 * `has_session` cookie exists — it never calls the backend or decodes a token. The real
 * check is `<AuthGuard>` (via `GET /users/me`) and the backend guards on every API.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (PUBLIC_ONLY_PATHS.includes(pathname)) {
    return hasSession
      ? NextResponse.redirect(new URL('/dashboard', request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*', '/admin/:path*', '/login', '/register'],
};
