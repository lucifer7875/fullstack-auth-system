import Link from 'next/link';
import { LogoMark } from '@/components/ui/Logo';
import { ArrowRightIcon, BadgeIcon, KeyIcon, RefreshIcon, ShieldIcon } from '@/components/ui/icons';

const FEATURES = [
  {
    title: 'Secure sessions',
    text: 'Tokens live in httpOnly cookies, out of reach of browser scripts.',
    Icon: ShieldIcon,
    tone: 'from-indigo-500 to-violet-500 shadow-indigo-200',
  },
  {
    title: 'Silent refresh',
    text: 'Short-lived access tokens renew themselves without interrupting you.',
    Icon: RefreshIcon,
    tone: 'from-sky-500 to-cyan-400 shadow-sky-200',
  },
  {
    title: 'Password reset',
    text: 'Forgot it? A single-use link arrives in your inbox in seconds.',
    Icon: KeyIcon,
    tone: 'from-fuchsia-500 to-pink-500 shadow-fuchsia-200',
  },
  {
    title: 'Verified accounts',
    text: 'Confirm your email to unlock everything, with roles for admins.',
    Icon: BadgeIcon,
    tone: 'from-emerald-500 to-teal-400 shadow-emerald-200',
  },
] as const;

const FOCUS =
  'focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:outline-none';

export default function HomePage() {
  return (
    <main className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-12 px-4 py-16 text-center">
      <section className="animate-rise relative z-10 flex flex-col items-center gap-5">
        <LogoMark className="size-16" />
        <h1 className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          Auth System
        </h1>
        <p className="max-w-xl text-lg text-slate-600">
          Register, log in and manage your account with secure, cookie-based sessions.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-300/60 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-300/60 ${FOCUS}`}
          >
            Log in
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link
            href="/register"
            className={`rounded-xl border border-indigo-200 bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 ${FOCUS}`}
          >
            Create an account
          </Link>
        </div>
      </section>

      <ul className="relative z-10 grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ title, text, Icon, tone }, index) => (
          <li
            key={title}
            style={{ animationDelay: `${150 + index * 80}ms` }}
            className="animate-rise flex flex-col items-center gap-3 rounded-2xl border border-white bg-white/80 p-5 shadow-lg ring-1 shadow-indigo-100 ring-indigo-100 backdrop-blur transition hover:-translate-y-1"
          >
            <span
              className={`inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${tone}`}
            >
              <Icon className="size-6" />
            </span>
            <h2 className="font-bold text-indigo-900">{title}</h2>
            <p className="text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
