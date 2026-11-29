'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import { isErrorCode } from '@/lib/errors';
import { resetPassword } from '../api';
import { applyApiError } from '../form-errors';
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas';
import { TEXT_LINK } from '@/components/ui/text-link';

const FIELDS = ['password', 'confirmPassword'] as const;
const MAX_TOKEN_LENGTH = 512;

function InvalidLink() {
  return (
    <>
      <Alert variant="error">This link is invalid or has expired.</Alert>
      <Link href="/forgot-password" className={`text-sm ${TEXT_LINK}`}>
        Request a new reset link
      </Link>
    </>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  // The token is read from the URL only and never stored anywhere.
  const token = useSearchParams().get('token');
  const [formError, setFormError] = useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
  });

  if (!token || token.length > MAX_TOKEN_LENGTH || linkInvalid) return <InvalidLink />;

  async function onSubmit({ password }: ResetPasswordValues) {
    setFormError(null);
    try {
      await resetPassword(token as string, password);
      router.replace('/login?reset=1');
    } catch (error) {
      if (isErrorCode(error, 'INVALID_OR_EXPIRED_TOKEN')) {
        setLinkInvalid(true);
        return;
      }
      applyApiError(error, { setError, setFormError, fields: FIELDS });
      resetField('password');
      resetField('confirmPassword');
    }
  }

  return (
    <>
      {formError && <Alert variant="error">{formError}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          readOnly={isSubmitting}
          error={errors.password?.message}
          {...register('password')}
        />
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          readOnly={isSubmitting}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" loading={isSubmitting} loadingText="Updating…">
          Update password
        </Button>
      </form>
    </>
  );
}
