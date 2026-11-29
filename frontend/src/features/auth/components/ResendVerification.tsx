'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { getErrorMessage } from '@/lib/errors';
import { resendVerification } from '../api';

interface Feedback {
  variant: 'success' | 'error';
  text: string;
}

/** "Resend link" button with its own status line (success or the mapped error, e.g. 429). */
export function ResendVerification({ label = 'Resend link' }: Readonly<{ label?: string }>) {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function onClick() {
    setSending(true);
    setFeedback(null);
    try {
      await resendVerification();
      setFeedback({ variant: 'success', text: 'Verification link sent. Check your inbox.' });
    } catch (error) {
      setFeedback({ variant: 'error', text: getErrorMessage(error) });
    } finally {
      setSending(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button variant="secondary" loading={sending} loadingText="Sending…" onClick={onClick}>
        {label}
      </Button>
      {feedback && (
        <span
          role={feedback.variant === 'error' ? 'alert' : 'status'}
          className={`text-sm ${feedback.variant === 'error' ? 'text-red-700' : 'text-green-800'}`}
        >
          {feedback.text}
        </span>
      )}
    </span>
  );
}
