'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import { forgotPassword } from '../api';
import { applyApiError } from '../form-errors';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas';
import { TEXT_LINK } from '@/components/ui/text-link';

const FIELDS = ['email'] as const;

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
  });

  async function onSubmit({ email }: ForgotPasswordValues) {
    setFormError(null);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (error) {
      applyApiError(error, { setError, setFormError, fields: FIELDS });
    }
  }

  return (
    <>
      {sent && (
        <Alert variant="success">
          If that email is registered, a reset link has been sent. Check your inbox.
        </Alert>
      )}
      {formError && <Alert variant="error">{formError}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          readOnly={isSubmitting}
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" loading={isSubmitting} loadingText="Sending…">
          Send reset link
        </Button>
      </form>
      <p className="text-sm">
        <Link href="/login" className={TEXT_LINK}>
          Back to log in
        </Link>
      </p>
    </>
  );
}
