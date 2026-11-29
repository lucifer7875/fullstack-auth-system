'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/Logo';
import { logout } from '@/features/auth/api';
import { useAuthStore } from '@/store/auth-store';

const LINK =
  'rounded-full px-3 py-1.5 font-medium text-indigo-700 transition hover:bg-indigo-100 hover:text-indigo-900 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none';

export function NavBar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);
  const [loggingOut, setLoggingOut] = useState(false);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Logout must always end in a logged-out UI, even if the request failed.
    } finally {
      clear();
      router.replace('/login');
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-indigo-100 bg-white/80 shadow-sm shadow-indigo-100/60 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-2.5"
      >
        <ul className="flex items-center gap-1 text-sm">
          <li>
            <Link href="/dashboard" className="mr-2 flex items-center gap-2 font-bold">
              <LogoMark className="size-8" />
              <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                Auth System
              </span>
            </Link>
          </li>
          <li>
            <Link href="/profile" className={LINK}>
              Profile
            </Link>
          </li>
          {user?.role === 'admin' && (
            <li>
              <Link href="/admin/users" className={LINK}>
                Admin
              </Link>
            </li>
          )}
        </ul>
        <div className="flex items-center gap-3 text-sm">
          {user && (
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 py-1 pr-3 pl-1 font-medium text-violet-800">
              <span
                aria-hidden="true"
                className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white"
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              {user.name}
            </span>
          )}
          <Button
            variant="secondary"
            loading={loggingOut}
            loadingText="Logging out…"
            onClick={onLogout}
          >
            Log out
          </Button>
        </div>
      </nav>
    </header>
  );
}
