'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ShieldIcon } from '@/components/ui/icons';
import { useAuthStore } from '@/store/auth-store';
import type { UserRole } from '@/types/api';

export function PermissionDenied({ message }: Readonly<{ message?: string }>) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-2xl border border-rose-100 bg-white/85 p-6 shadow-lg shadow-rose-100">
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-orange-400 text-white shadow-md shadow-rose-200">
        <ShieldIcon className="size-6" />
      </span>
      <h1 className="text-2xl font-bold text-indigo-900">Access denied</h1>
      <p className="text-slate-600">{message ?? "You don't have permission to view this page."}</p>
      <Link
        href="/dashboard"
        className="text-sm font-semibold text-violet-700 underline decoration-violet-300 underline-offset-4 hover:text-fuchsia-600"
      >
        Back to dashboard
      </Link>
    </section>
  );
}

/** UI convenience only — the backend `@Roles()` guard is the real enforcement. */
export function RequireRole({ role, children }: Readonly<{ role: UserRole; children: ReactNode }>) {
  const user = useAuthStore((state) => state.user);
  return user?.role === role ? <>{children}</> : <PermissionDenied />;
}
