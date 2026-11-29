import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p
        aria-hidden="true"
        className="bg-gradient-to-r from-sky-500 via-violet-500 to-fuchsia-500 bg-clip-text text-8xl font-extrabold text-transparent"
      >
        404
      </p>
      <h1 className="text-2xl font-bold text-indigo-900">Page not found</h1>
      <p className="text-slate-600">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-300/60 transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Back to home
      </Link>
    </main>
  );
}
