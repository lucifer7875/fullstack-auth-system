'use client';

import { useCallback, type ComponentType, type ReactNode } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { BadgeIcon, CalendarIcon, MailIcon, UserIcon } from '@/components/ui/icons';
import { getCurrentUser } from '@/features/auth/api';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { useAuthStore } from '@/store/auth-store';
import { useRemote } from '@/lib/use-remote';
import { formatDate } from '../format';

interface RowProps {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  tone: string;
  children: ReactNode;
}

function Row({ label, Icon, tone, children }: Readonly<RowProps>) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-sm ring-1 ring-indigo-50">
      <span
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}
      >
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
        <dt className="w-36 text-sm font-medium text-slate-500">{label}</dt>
        <dd className="font-semibold text-indigo-900">{children}</dd>
      </div>
    </div>
  );
}

export function ProfileContent() {
  const setUser = useAuthStore((state) => state.setUser);
  // Always fetch fresh: the profile must be current, not whatever the store cached.
  const fetchProfile = useCallback(
    () =>
      getCurrentUser().then((user) => {
        setUser(user);
        return user;
      }),
    [setUser],
  );
  const { state, reload } = useRemote(fetchProfile);

  if (state.status === 'loading') return <Spinner label="Loading your profile…" />;
  if (state.status === 'error') {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="error">Could not load your profile.</Alert>
        <Button onClick={reload}>Retry</Button>
      </div>
    );
  }

  const user = state.data;
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-indigo-900">Your profile</h1>
      <div className="overflow-hidden rounded-3xl border border-white bg-white/85 shadow-xl ring-1 shadow-indigo-100 ring-indigo-100">
        <div className="flex items-center gap-4 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 p-6 text-white">
          <span
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full bg-white/25 text-2xl font-extrabold ring-4 ring-white/40"
          >
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <p className="flex flex-col">
            <span className="text-xl font-bold">Account overview</span>
            <span className="text-sm text-indigo-50">Your details at a glance</span>
          </p>
        </div>
        <dl className="flex flex-col gap-3 bg-indigo-50/40 p-5">
          <Row label="Name" Icon={UserIcon} tone="bg-indigo-100 text-indigo-600">
            {user.name}
          </Row>
          <Row label="Email" Icon={MailIcon} tone="bg-sky-100 text-sky-600">
            {user.email}
          </Row>
          <Row label="Member since" Icon={CalendarIcon} tone="bg-fuchsia-100 text-fuchsia-600">
            {formatDate(user.createdAt)}
          </Row>
          <Row label="Role" Icon={BadgeIcon} tone="bg-violet-100 text-violet-600">
            {user.role === 'admin' ? 'Admin' : 'User'}
          </Row>
          <Row label="Email status" Icon={MailIcon} tone="bg-emerald-100 text-emerald-600">
            {user.emailVerified ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-sm text-emerald-700">
                Verified
              </span>
            ) : (
              <span className="inline-flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm text-amber-700">
                  Not verified
                </span>
                <ResendVerification />
              </span>
            )}
          </Row>
        </dl>
      </div>
    </section>
  );
}
