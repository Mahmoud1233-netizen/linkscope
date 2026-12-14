import Link from 'next/link'
import { ArrowLeft, Link2Off } from 'lucide-react'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-zinc-50 px-4 py-6 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none fixed inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Logo href="/" />
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto my-12 w-full max-w-md text-center">
        <div className="rounded-2xl border border-zinc-200/90 bg-white/95 p-8 shadow-xl shadow-zinc-950/5 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:shadow-black/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <Link2Off className="h-6 w-6" />
          </div>
          <p className="mt-4 font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            404 &middot; Link Not Found
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            This short link is unavailable
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            The requested link may have expired, been deactivated by its owner, or does not
            exist.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back home
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-5xl text-center text-xs text-zinc-500">
        LinkScope &mdash; Smart Link Intelligence Platform
      </footer>
    </div>
  )
}
