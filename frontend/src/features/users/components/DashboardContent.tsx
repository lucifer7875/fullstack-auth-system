'use client';

import Link from 'next/link';
import type { ComponentType } from 'react';
import { ArrowRightIcon, BadgeIcon, UserIcon, UsersIcon } from '@/components/ui/icons';
import { useAuthStore } from '@/store/auth-store';

interface ActionCardProps {
  href: string;
  title: string;
  text: string;
  Icon: ComponentType<{ className?: string }>;
  tone: string;
}

function ActionCard({ href, title, text, Icon, tone }: Readonly<ActionCardProps>) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-white bg-white/85 p-5 shadow-lg ring-1 shadow-indigo-100 ring-indigo-100 transition hover:-translate-y-1 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none"
    >
      <span
        className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${tone}`}
      >
        <Icon className="size-6" />
      </span>
      <span className="flex flex-1 flex-col">
        <span className="font-bold text-indigo-900">{title}</span>
        <span className="text-sm text-slate-600">{text}</span>
      </span>
      <ArrowRightIcon className="size-5 text-violet-400 transition group-hover:translate-x-1" />
    </Link>
  );
}

export function DashboardContent() {
  const user = useAuthStore((state) => state.user);

  return (
    <section className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-8 text-white shadow-xl shadow-violet-300/60">
        <span
          aria-hidden="true"
          className="animate-drift absolute -top-10 -right-10 size-48 rounded-full bg-white/20 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-12 left-1/3 size-40 rounded-full bg-sky-300/30 blur-2xl"
        />
        <h1 className="relative text-3xl font-extrabold tracking-tight">Hello, {user?.name}</h1>
        <p className="relative mt-2 max-w-md text-indigo-50">
          You are logged in. This page requires a valid session.
        </p>
        {user && (
          <p className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-sm font-medium backdrop-blur">
            <BadgeIcon className="size-4" />
            {user.role === 'admin' ? 'Administrator' : 'Member'}
          </p>
        )}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          <ActionCard
            href="/profile"
            title="View your profile"
            text="Name, email and membership details"
            Icon={UserIcon}
            tone="from-sky-500 to-cyan-400 shadow-sky-200"
          />
        </li>
        {user?.role === 'admin' && (
          <li>
            <ActionCard
              href="/admin/users"
              title="Manage users"
              text="Browse every registered account"
              Icon={UsersIcon}
              tone="from-fuchsia-500 to-pink-500 shadow-fuchsia-200"
            />
          </li>
        )}
      </ul>
    </section>
  );
}
