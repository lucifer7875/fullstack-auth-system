import { forwardRef, type InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

/** Labelled input whose error text is linked with `aria-describedby` / `aria-invalid`. */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(function FormField(
  { id, label, error, ...rest },
  ref,
) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-indigo-900">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="rounded-lg border border-indigo-200 bg-white px-3 py-2.5 text-sm text-slate-700 shadow-sm transition placeholder:text-slate-400 read-only:bg-indigo-50 hover:border-indigo-300 focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none aria-[invalid=true]:border-rose-400 aria-[invalid=true]:bg-rose-50 aria-[invalid=true]:focus-visible:ring-rose-200"
        {...rest}
      />
      {error && (
        <p id={errorId} className="text-sm font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
});
