import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from '@/components/ui/Logo';

/** Centered card shell shared by every public auth page. One `<h1>` per page lives here. */
export function AuthCard({
  title,
  description,
  children,
}: Readonly<{ title: string; description?: string; children: ReactNode }>) {
  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Link href="/" className="relative z-10 flex items-center justify-center gap-2.5 self-center">
        <LogoMark />
        <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-lg font-bold text-transparent">
          Auth System
        </span>
      </Link>
      <header className="animate-rise relative z-10 flex flex-col gap-1.5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-indigo-900">{title}</h1>
        {description && <p className="text-sm text-slate-600">{description}</p>}
      </header>
      <div className="animate-rise relative z-10 flex flex-col gap-4 overflow-hidden rounded-2xl border border-white bg-white/85 p-6 shadow-xl ring-1 shadow-indigo-200/60 ring-indigo-100 backdrop-blur [animation-delay:80ms]">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-sky-400 via-violet-500 to-fuchsia-500"
        />
        {children}
      </div>
    </main>
  );
}
