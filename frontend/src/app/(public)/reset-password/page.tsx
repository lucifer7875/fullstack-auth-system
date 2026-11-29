import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/layout/AuthCard';
import { Spinner } from '@/components/ui/Spinner';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';

export const metadata: Metadata = { title: 'Reset password' };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Reset password" description="Choose a new password for your account.">
      {/* useSearchParams() needs a Suspense boundary so the shell can still prerender */}
      <Suspense fallback={<Spinner />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
