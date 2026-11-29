'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import { formatWait, getErrorMessage, parseApiError } from '@/lib/errors';
import { safeNextPath } from '@/lib/safe-redirect';
import { useAuthStore } from '@/store/auth-store';
import { login } from '../api';
import { loginSchema, type LoginValues } from '../schemas';
import { useCountdown } from '../use-countdown';
import { TEXT_LINK } from '@/components/ui/text-link';

const NOTICES: Record<string, string> = {
  registered: 'Account created. Please log in.',
  expired: 'Your session has expired. Please log in again.',
  reset: 'Password updated. Please log in.',
};
const NOTICE_KEYS = Object.keys(NOTICES);

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((state) => state.setUser);
  const [formError, setFormError] = useState<string | null>(null);
  const { remaining, start } = useCountdown();
  const {
    register,
    handleSubmit,
    resetField,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), mode: 'onTouched' });

  const noticeKey = NOTICE_KEYS.find((key) => searchParams.get(key) === '1');

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const { user } = await login(values);
      setUser(user);
      router.replace(safeNextPath(searchParams.get('next')));
    } catch (error) {
      const { status, retryAfterSeconds } = parseApiError(error);
      if (status === 429) {
        start(retryAfterSeconds ?? 0);
        setFormError(
          retryAfterSeconds
            ? `Too many failed attempts. Please try again in ${formatWait(retryAfterSeconds)}.`
            : 'Too many failed attempts. Please try again later.',
        );
        return;
      }
      setFormError(getErrorMessage(error));
      resetField('password');
      setFocus('password');
    }
  }

  return (
    <>
      {noticeKey && !formError && <Alert variant="success">{NOTICES[noticeKey]}</Alert>}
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
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          readOnly={isSubmitting}
          error={errors.password?.message}
          {...register('password')}
        />
        <Button
          type="submit"
          loading={isSubmitting}
          loadingText="Logging in…"
          disabled={remaining > 0}
        >
          {remaining > 0 ? `Try again in ${remaining}s` : 'Log in'}
        </Button>
      </form>
      <p className="flex justify-between text-sm">
        <Link href="/register" className={TEXT_LINK}>
          Create an account
        </Link>
        <Link href="/forgot-password" className={TEXT_LINK}>
          Forgot password?
        </Link>
      </p>
    </>
  );
}
