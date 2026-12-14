'use client'

import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Link2,
  Plus,
  ShieldAlert,
} from 'lucide-react'
import {
  ClicksTimelineChart,
  DeviceBreakdownChart,
} from '@/components/analytics/analytics-charts'
import { computeLinkSummaryStats } from '@/lib/analytics'
import type { LinkClickRecord, LinkRecord } from '@/lib/types'

interface AnalyticsDashboardProps {
  mode: 'overview' | 'analytics'
  links: LinkRecord[]
  clicks: LinkClickRecord[]
}

export function AnalyticsDashboard({
  mode,
  links,
  clicks,
}: AnalyticsDashboardProps) {
  const stats = computeLinkSummaryStats(links)
  const topLinks = [...links]
    .sort((a, b) => (b.click_count ?? 0) - (a.click_count ?? 0))
    .slice(0, 8)

  const kpiCards = [
    {
      label: 'Total Links',
      value: String(stats.totalLinks),
      hint: `${stats.healthyCount} healthy across workspace`,
      icon: Link2,
      tone: 'text-indigo-600 bg-indigo-500/10 dark:text-indigo-400 dark:bg-indigo-500/15',
    },
    {
      label: 'Total Clicks',
      value: stats.totalClicks.toLocaleString(),
      hint: `${clicks.length.toLocaleString()} logged click events`,
      icon: BarChart3,
      tone: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-400 dark:bg-cyan-500/15',
    },
    {
      label: 'Healthy Links %',
      value: `${stats.healthyPercentage}%`,
      hint:
        stats.totalLinks === 0
          ? 'No links checked yet'
          : `${stats.healthyCount} of ${stats.totalLinks} returning 2xx–3xx`,
      icon: Activity,
      tone: 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-500/15',
    },
    {
      label: 'Broken Links Alert',
      value: String(stats.brokenCount),
      hint:
        stats.brokenCount > 0
          ? 'Requires destination inspection'
          : 'All monitored links are online',
      icon: ShieldAlert,
      tone:
        stats.brokenCount > 0
          ? 'text-rose-600 bg-rose-500/10 dark:text-rose-400 dark:bg-rose-500/15'
          : 'text-zinc-600 bg-zinc-500/10 dark:text-zinc-400 dark:bg-zinc-500/15',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {mode === 'overview' ? 'Overview' : 'Analytics'}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {mode === 'overview'
              ? 'Real-time snapshot of your link inventory, traffic velocity, and destination uptime.'
              : 'Deep-dive click trends, device breakdown, and top-performing short links.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/links"
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            Manage Links
          </Link>
          {mode === 'overview' && (
            <Link
              href="/dashboard/analytics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Full Analytics
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Broken Links Alert Banner */}
      {stats.brokenCount > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 sm:items-center">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                {stats.brokenCount} broken {stats.brokenCount === 1 ? 'link' : 'links'} detected
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-300">
                One or more destination URLs returned a 4xx/5xx status or failed to respond.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/links?health=broken"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-700"
          >
            Inspect broken links
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </p>
                <span className={`inline-flex rounded-lg p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{card.hint}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ClicksTimelineChart clicks={clicks} />
        </div>
        <div>
          <DeviceBreakdownChart clicks={clicks} />
        </div>
      </div>

      {/* Top Performing Links Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
        <div className="flex items-center justify-between border-b border-zinc-200/80 px-5 py-4 dark:border-zinc-800/80">
          <div>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Top Performing Links
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Ranked by total clicks with live destination health status
            </p>
          </div>
          <Link
            href="/dashboard/links"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View all
          </Link>
        </div>

        {topLinks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              No links to rank yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Create your first short link to start measuring performance.
            </p>
            <Link
              href="/dashboard/links"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Create link
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200/80 bg-zinc-50/70 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Link</th>
                  <th className="px-5 py-3">Health</th>
                  <th className="px-5 py-3 text-right">Clicks</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {topLinks.map((link) => (
                  <tr
                    key={link.id}
                    className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                  >
                    <td className="max-w-xs px-5 py-3.5">
                      <p className="truncate font-medium text-zinc-950 dark:text-zinc-50">
                        {link.title || link.original_url}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-indigo-600 dark:text-indigo-400">
                        /s/{link.slug}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {link.is_healthy ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          {link.http_status ? `${link.http_status} OK` : 'Healthy'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
                          <AlertTriangle className="h-3 w-3" />
                          {link.http_status ? `Broken (${link.http_status})` : 'Unreachable'}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {(link.click_count ?? 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/dashboard/links/${link.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Inspect
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
