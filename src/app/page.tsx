import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Globe,
  Link2,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'

const FEATURES = [
  {
    title: 'Smart Link Management',
    description:
      'Create branded short slugs, organize campaigns into collections, generate instant QR codes, and route traffic via fast 302 redirects.',
    icon: Link2,
    accent: 'from-indigo-500/15 to-violet-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    title: 'Metadata Intelligence',
    description:
      'Automatically scrape Open Graph tags, titles, and meta descriptions on link creation so every destination renders a rich social preview.',
    icon: Sparkles,
    accent: 'from-cyan-500/15 to-sky-500/15 text-cyan-600 dark:text-cyan-400',
  },
  {
    title: 'Health Monitoring',
    description:
      'Detect broken links before your users do with automated HEAD/GET status checks, timeout guards, and real-time HTTP status tracking.',
    icon: Activity,
    accent: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    title: 'Click Analytics',
    description:
      'Capture accurate visit counts, referrer sources, and device user-agents on every redirect without slowing down end-user navigation.',
    icon: BarChart3,
    accent: 'from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-400',
  },
]

const SECURITY_PILLARS = [
  {
    label: 'SSRF-Hardened Scraping',
    detail: 'Blocks loopback and private IP ranges before fetching external URLs.',
    icon: ShieldCheck,
  },
  {
    label: 'Strict 5s Timeouts',
    detail: 'AbortController guards prevent slow origins from stalling workers.',
    icon: Zap,
  },
  {
    label: 'Row Level Security',
    detail: 'PostgreSQL RLS policies isolate workspace links, collections, and stats.',
    icon: Lock,
  },
]

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none fixed inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[420px] max-w-4xl rounded-full bg-gradient-to-tr from-indigo-500/20 via-violet-500/15 to-cyan-500/20 blur-3xl dark:from-indigo-500/25 dark:via-violet-500/15 dark:to-cyan-500/20"
      />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo href="/" />

          <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400 md:flex">
            <a
              href="#features"
              className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Features
            </a>
            <a
              href="#intelligence"
              className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Intelligence
            </a>
            <a
              href="#security"
              className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Security
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Get started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10">
        <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/90 px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Smart Link Intelligence Platform
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-6xl sm:leading-[1.08]">
              Every short link,{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400">
                monitored &amp; enriched
              </span>{' '}
              automatically.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              LinkScope combines fast URL shortening with automated Open Graph metadata
              extraction, continuous link health monitoring, and actionable click analytics in a
              single developer-first workspace.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:w-auto"
              >
                Create free workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white/90 px-6 py-3 text-sm font-medium text-zinc-700 shadow-xs transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:w-auto"
              >
                Sign in to dashboard
              </Link>
            </div>
          </div>

          {/* Product Preview Card */}
          <div id="intelligence" className="mx-auto mt-16 max-w-4xl">
            <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/90 shadow-2xl shadow-zinc-950/5 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:shadow-black/50">
              <div className="flex items-center justify-between border-b border-zinc-200/80 px-5 py-3.5 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="ml-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    linkscope.app / workspace / launch-2026
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  200 OK &middot; Healthy
                </span>
              </div>

              <div className="grid gap-6 p-6 md:grid-cols-5">
                <div className="space-y-4 md:col-span-3">
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <Globe className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                            /s/product-launch
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            https://docs.linkscope.dev/releases/v2-intelligence
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                        302 Redirect
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Extracted Open Graph Metadata
                    </p>
                    <p className="mt-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      LinkScope v2.0 — Real-Time Link Health &amp; OG Previews
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Automated HTML metadata parsing with Cheerio, SSRF-safe HTTP health probes,
                      and collection-level click attribution.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">
                        <FolderKanban className="h-3 w-3" />
                        Release Notes
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">
                        <QrCode className="h-3 w-3" />
                        QR Ready
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70 md:col-span-2">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Live Telemetry
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Total Clicks</p>
                        <p className="mt-1 text-xl font-semibold tracking-tight">12,480</p>
                      </div>
                      <div className="rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Avg Latency</p>
                        <p className="mt-1 text-xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">
                          42ms
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Direct / App</span>
                      <span className="font-medium">54%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div className="h-full w-[54%] rounded-full bg-indigo-500" />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">GitHub &amp; Docs</span>
                      <span className="font-medium">31%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div className="h-full w-[31%] rounded-full bg-cyan-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="border-t border-zinc-200/70 bg-white/60 py-20 dark:border-zinc-800/70 dark:bg-zinc-900/30"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                Built for Modern Teams
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything you need to trust every URL you share
              </h2>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
                Go beyond bare redirects with automated link health checks, metadata inspection,
                and organized team collections.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon
                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:hover:border-zinc-700"
                  >
                    <div
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Security Pillars */}
        <section id="security" className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-zinc-200/90 bg-white/90 p-8 shadow-sm dark:border-zinc-800/90 dark:bg-zinc-900/80 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                    Security First
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    Hardened URL inspection by default
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    External URL fetching is isolated behind strict protocol validation, IP
                    allow/deny checks, and request timeouts.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
                  {SECURITY_PILLARS.map((pillar) => {
                    const Icon = pillar.icon
                    return (
                      <div
                        key={pillar.label}
                        className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
                      >
                        <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        <h3 className="mt-3 text-sm font-semibold">{pillar.label}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {pillar.detail}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/70 py-8 dark:border-zinc-800/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
          <Logo href="/" size="sm" />
          <p>&copy; {new Date().getFullYear()} LinkScope. Built with Next.js &amp; Supabase.</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-zinc-950 dark:hover:text-zinc-100">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-zinc-950 dark:hover:text-zinc-100">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
