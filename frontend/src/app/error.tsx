'use client';

import { Button } from '@/components/ui/Button';
import { AlertIcon } from '@/components/ui/icons';

// The error object is deliberately not rendered: users never see raw error text.
export default function Error({ retry }: Readonly<{ error: unknown; retry: () => void }>) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-400 text-white shadow-lg shadow-rose-200">
        <AlertIcon className="size-8" />
      </span>
      <h1 className="text-2xl font-bold text-indigo-900">Something went wrong</h1>
      <p className="text-slate-600">An unexpected error occurred. Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}
