/** Full-viewport decorative colour blobs behind every page. Purely visual. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <span className="animate-drift absolute -top-24 -left-24 size-96 rounded-full bg-violet-300/40 blur-3xl" />
      <span className="animate-drift absolute top-1/3 -right-24 size-96 rounded-full bg-pink-300/40 blur-3xl [animation-delay:-5s]" />
      <span className="animate-drift absolute -bottom-24 left-1/4 size-96 rounded-full bg-sky-300/40 blur-3xl [animation-delay:-9s]" />
    </div>
  );
}
