import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/layout/AuthCard';
import { Spinner } from '@/components/ui/Spinner';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

export const metadata: Metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return (
    <AuthCard title="Create an account" description="Sign up with your name, email and a password.">
      {/* useSearchParams() needs a Suspense boundary so the shell can still prerender */}
      <Suspense fallback={<Spinner />}>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
