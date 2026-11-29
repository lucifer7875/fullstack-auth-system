import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/layout/AuthCard';
import { Spinner } from '@/components/ui/Spinner';
import { VerifyEmailStatus } from '@/features/auth/components/VerifyEmailStatus';

export const metadata: Metadata = { title: 'Verify email' };

export default function VerifyEmailPage() {
  return (
    <AuthCard title="Verify email" description="Confirming your email address.">
      {/* useSearchParams() needs a Suspense boundary so the shell can still prerender */}
      <Suspense fallback={<Spinner />}>
        <VerifyEmailStatus />
      </Suspense>
    </AuthCard>
  );
}
