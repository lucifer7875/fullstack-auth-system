import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/layout/AuthCard';
import { Spinner } from '@/components/ui/Spinner';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot password"
      description="We will email you a link to reset your password."
    >
      {/* useSearchParams() needs a Suspense boundary so the shell can still prerender */}
      <Suspense fallback={<Spinner />}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
