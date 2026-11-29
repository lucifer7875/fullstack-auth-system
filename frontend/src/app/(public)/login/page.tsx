import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/layout/AuthCard';
import { Spinner } from '@/components/ui/Spinner';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <AuthCard title="Log in" description="Welcome back. Enter your details to continue.">
      {/* useSearchParams() needs a Suspense boundary so the shell can still prerender */}
      <Suspense fallback={<Spinner />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
