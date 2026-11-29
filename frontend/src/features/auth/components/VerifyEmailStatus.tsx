'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { getErrorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import { getCurrentUser, verifyEmail } from '../api';
import { ResendVerification } from './ResendVerification';
import { TEXT_LINK } from '@/components/ui/text-link';

type State = { phase: 'verifying' } | { phase: 'done' } | { phase: 'failed'; message: string };

const MISSING_TOKEN = 'This link is invalid or has expired.';

export function VerifyEmailStatus() {
  const token = useSearchParams().get('token');
  const isLoggedIn = useAuthStore((store) => store.status === 'authenticated');
  const setUser = useAuthStore((store) => store.setUser);
  const [state, setState] = useState<State>(
    token ? { phase: 'verifying' } : { phase: 'failed', message: MISSING_TOKEN },
  );
  // React strict mode runs effects twice in development; a verification token is single-use.
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verifyEmail(token)
      .then(async () => {
        setState({ phase: 'done' });
        // Keep the nav banner in sync when the visitor is already logged in.
        if (useAuthStore.getState().status === 'authenticated') setUser(await getCurrentUser());
      })
      .catch((error: unknown) => setState({ phase: 'failed', message: getErrorMessage(error) }));
  }, [token, setUser]);

  if (state.phase === 'verifying') {
    return (
      <p aria-live="polite" className="flex items-center gap-2 text-sm">
        <Spinner label="Verifying your email…" /> Verifying…
      </p>
    );
  }

  if (state.phase === 'done') {
    return (
      <>
        <Alert variant="success">Email verified!</Alert>
        <Link href={isLoggedIn ? '/dashboard' : '/login'} className={`text-sm ${TEXT_LINK}`}>
          {isLoggedIn ? 'Go to dashboard' : 'Log in'}
        </Link>
      </>
    );
  }

  return (
    <>
      <Alert variant="error">{state.message}</Alert>
      {isLoggedIn ? (
        <ResendVerification />
      ) : (
        <Link href="/login" className={`text-sm ${TEXT_LINK}`}>
          Log in to request a new link
        </Link>
      )}
    </>
  );
}
