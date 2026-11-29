'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/forms/FormField';
import { register as registerUser } from '../api';
import { applyApiError } from '../form-errors';
import { registerSchema, type RegisterValues } from '../schemas';
import { TEXT_LINK } from '@/components/ui/text-link';

const FIELDS = ['name', 'email', 'password', 'confirmPassword'] as const;

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), mode: 'onTouched' });

  async function onSubmit({ name, email, password }: RegisterValues) {
    setFormError(null);
    try {
      await registerUser({ name, email, password });
      router.replace('/login?registered=1');
    } catch (error) {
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
          id="name"
          label="Name"
          autoComplete="name"
          readOnly={isSubmitting}
          error={errors.name?.message}
          {...register('name')}
        />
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
        <Button type="submit" loading={isSubmitting} loadingText="Creating account…">
          Create account
        </Button>
      </form>
      <p className="text-sm">
        Already have an account?{' '}
        <Link href="/login" className={TEXT_LINK}>
          Log in
        </Link>
      </p>
    </>
  );
}
