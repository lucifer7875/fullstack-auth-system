import { ShieldIcon } from './icons';

/** Brand mark: gradient tile with a shield. Decorative; the text next to it names the app. */
export function LogoMark({ className = 'size-10' }: Readonly<{ className?: string }>) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-300/60 ${className}`}
    >
      <ShieldIcon className="size-1/2" />
    </span>
  );
}
