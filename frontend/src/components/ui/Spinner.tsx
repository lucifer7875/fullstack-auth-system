export function Spinner({ label = 'Loading…' }: Readonly<{ label?: string }>) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-violet-600">
      <span
        aria-hidden="true"
        className="inline-block size-5 animate-spin rounded-full border-[3px] border-current border-t-transparent"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
