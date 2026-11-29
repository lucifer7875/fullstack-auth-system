import type { ReactNode } from 'react';
import { NavBar } from '@/components/layout/NavBar';
import { VerifyEmailBanner } from '@/components/layout/VerifyEmailBanner';
import { AuthGuard } from '@/features/auth/components/AuthGuard';

/** Every page under `(protected)/` renders behind <AuthGuard>: none can bypass it. */
export default function ProtectedLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AuthGuard>
      <NavBar />
      <VerifyEmailBanner />
      <main className="animate-rise mx-auto max-w-4xl px-4 py-8">{children}</main>
    </AuthGuard>
  );
}
