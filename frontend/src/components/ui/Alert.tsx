import type { ReactNode } from 'react';
import { AlertIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from './icons';

type Variant = 'error' | 'success' | 'info' | 'warning';

const STYLES: Record<Variant, string> = {
  error: 'border-rose-200 bg-rose-50 text-rose-800 [&>svg]:text-rose-500',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 [&>svg]:text-emerald-500',
  info: 'border-sky-200 bg-sky-50 text-sky-800 [&>svg]:text-sky-500',
  warning: 'border-amber-200 bg-amber-50 text-amber-800 [&>svg]:text-amber-500',
};

const ICONS = { error: XCircleIcon, success: CheckCircleIcon, info: InfoIcon, warning: AlertIcon };

/** Errors are announced immediately (`role="alert"`); other variants politely (`role="status"`). */
export function Alert({
  variant = 'info',
  children,
}: Readonly<{ variant?: Variant; children: ReactNode }>) {
  const VariantIcon = ICONS[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${STYLES[variant]}`}
    >
      <VariantIcon className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
