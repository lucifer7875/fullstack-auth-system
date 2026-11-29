'use client';

import { useCallback, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { listUsers } from '@/features/auth/api';
import { PermissionDenied, RequireRole } from '@/features/auth/components/RequireRole';
import { isErrorCode, parseApiError } from '@/lib/errors';
import { useRemote } from '@/lib/use-remote';
import type { PublicUser } from '@/types/api';
import { formatDate } from '../format';

const PAGE_SIZE = 10;

function toDenial(error: unknown): string | null | undefined {
  if (isErrorCode(error, 'EMAIL_NOT_VERIFIED'))
    return 'Please verify your email to access this page.';
  return parseApiError(error).status === 403 ? null : undefined;
}

function UsersTable({ items }: Readonly<{ items: PublicUser[] }>) {
  if (items.length === 0) return <p className="text-slate-600">No users found.</p>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-white bg-white/85 shadow-xl ring-1 shadow-indigo-100 ring-indigo-100">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Registered users</caption>
        <thead className="bg-gradient-to-r from-indigo-100 via-violet-100 to-fuchsia-100 text-indigo-900">
          <tr>
            {['Name', 'Email', 'Role', 'Verified', 'Created'].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((user) => (
            <tr
              key={user.id}
              className="border-t border-indigo-50 transition even:bg-indigo-50/40 hover:bg-violet-50"
            >
              <td className="px-4 py-3 font-semibold text-indigo-900">{user.name}</td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${user.role === 'admin' ? 'bg-fuchsia-100 text-fuchsia-700' : 'bg-sky-100 text-sky-700'}`}
                >
                  {user.role}
                </span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${user.emailVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}
                >
                  {user.emailVerified ? 'Yes' : 'No'}
                </span>
              </td>
              <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsersList() {
  const [page, setPage] = useState(1);
  const fetchPage = useCallback(() => listUsers(page, PAGE_SIZE), [page]);
  const { state, reload } = useRemote(fetchPage);

  // 403 (role changed since login) or an unverified admin email: show the permission view.
  const denial = state.status === 'error' ? toDenial(state.error) : undefined;
  if (denial !== undefined) return <PermissionDenied message={denial ?? undefined} />;

  return (
    <section className="flex flex-col gap-4" aria-busy={state.status === 'loading'}>
      <h1 className="text-2xl font-bold text-indigo-900">Users</h1>
      {state.status === 'loading' && <Spinner label="Loading users…" />}
      {state.status === 'error' && (
        <div className="flex flex-col items-start gap-3">
          <Alert variant="error">Could not load users.</Alert>
          <Button onClick={reload}>Retry</Button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          <UsersTable items={state.data.items} />
          <nav
            aria-label="Pagination"
            className="flex items-center gap-3 text-sm font-medium text-indigo-800"
          >
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span>
              Page {state.data.pagination.page} of {Math.max(1, state.data.pagination.totalPages)}
            </span>
            <Button
              variant="secondary"
              disabled={page >= state.data.pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </nav>
        </>
      )}
    </section>
  );
}

export function AdminUsersContent() {
  return (
    <RequireRole role="admin">
      <UsersList />
    </RequireRole>
  );
}
