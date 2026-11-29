'use client';

import { AlertIcon } from '@/components/ui/icons';
import { ResendVerification } from '@/features/auth/components/ResendVerification';
import { useAuthStore } from '@/store/auth-store';

/** Persistent notice for unverified accounts; dashboard and profile stay usable ("limited access"). */
export function VerifyEmailBanner() {
  const unverified = useAuthStore((state) => state.user !== null && !state.user.emailVerified);
  if (!unverified) return null;

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-gradient-to-r from-amber-100 via-orange-100 to-rose-100 text-amber-900"
    >
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
        <AlertIcon className="size-5 shrink-0 text-amber-600" />
        <span className="font-medium">
          Please verify your email. We sent you a link when you registered.
        </span>
        <ResendVerification />
      </div>
    </div>
  );
}
