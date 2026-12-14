'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Globe,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  ClicksTimelineChart,
  DeviceBreakdownChart,
} from '@/components/analytics/analytics-charts'
import { ReportLinkModal } from '@/components/links/report-link-modal'
import { getClickTimestamp } from '@/lib/analytics'
import type { LinkClickRecord, LinkRecord } from '@/lib/types'

interface SingleLinkAnalyticsProps {
  initialLink: LinkRecord
  clicks: LinkClickRecord[]
}

export function SingleLinkAnalytics({
  initialLink,
  clicks,
}: SingleLinkAnalyticsProps) {
  const [link, setLink] = useState<LinkRecord>(initialLink)
  const [isChecking, setIsChecking] = useState(false)
  const [isReportOpen, setIsReportOpen] = useState(false)

  async function handleRecheckHealth() {
    setIsChecking(true)
    try {
      const response = await fetch(`/api/links/${link.id}/check`, {
        method: 'POST',
      })
      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error ?? 'Failed to check link health.')
        return
      }
      setLink(data.link)
      if (data.link.is_healthy) {
        toast.success(`Healthy (HTTP ${data.link.http_status})`)
      } else {
        toast.error(
          data.link.http_status
            ? `Broken (HTTP ${data.link.http_status})`
            : 'Destination unreachable'
        )
      }
    } catch {
      toast.error('Unable to run health check.')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <Link
            href="/dashboard/links"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Links
          </Link>
          <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {link.title || link.original_url}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <a
              href={`/s/${link.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              /s/{link.slug}
              <ExternalLink className="h-3 w-3" />
            </a>
            <span className="truncate">{link.original_url}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRecheckHealth}
            disabled={isChecking}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-xs transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            {isChecking ? 'Checking...' : 'Re-check Health'}
          </button>

          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-amber-700 shadow-xs transition-colors hover:bg-amber-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-amber-400 dark:hover:bg-amber-950/30"
          >
            <Flag className="h-3.5 w-3.5" />
            Report Issue
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Clicks</span>
            <BarChart3 className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {(link.click_count ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {clicks.length} detailed click logs
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>HTTP Health</span>
            <Activity
              className={`h-4 w-4 ${
                link.is_healthy ? 'text-emerald-500' : 'text-rose-500'
              }`}
            />
          </div>
          <p className="mt-2.5 flex items-center gap-2 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {link.http_status ? `HTTP ${link.http_status}` : 'Unreachable'}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs">
            {link.is_healthy ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Destination healthy
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Needs attention
              </span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Last Checked</span>
            <Clock className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="mt-2.5 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            {link.last_checked_at
              ? new Date(link.last_checked_at).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Never'}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Status: {link.is_active ? 'Active' : 'Inactive'}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Created</span>
            <Calendar className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2.5 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            {new Date(link.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {link.collection ? `Collection: ${link.collection.name}` : 'No collection'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ClicksTimelineChart clicks={clicks} title="Link Clicks Over Time" />
        </div>
        <div>
          <DeviceBreakdownChart clicks={clicks} />
        </div>
      </div>

      {/* Health & Metadata Summary */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Health &amp; Metadata Snapshot
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Extracted Description
            </p>
            <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              {link.description || 'No description metadata extracted for this URL.'}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Health Check Summary
            </p>
            <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              Latest check recorded{' '}
              <span className="font-mono font-semibold">
                {link.http_status ? `HTTP ${link.http_status}` : 'no response'}
              </span>{' '}
              on{' '}
              {link.last_checked_at
                ? new Date(link.last_checked_at).toLocaleString()
                : 'N/A'}
              .
            </p>
          </div>
        </div>
      </div>

      {/* Recent Click Logs */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
        <div className="border-b border-zinc-200/80 px-5 py-4 dark:border-zinc-800/80">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Recent Click Logs
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Latest visitor telemetry captured via /s/{link.slug}
          </p>
        </div>

        {clicks.length === 0 ? (
          <div className="p-10 text-center">
            <Globe className="mx-auto h-6 w-6 text-zinc-400" />
            <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              No click logs yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Visit /s/{link.slug} to verify click tracking and referrer capture.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-zinc-200/80 bg-zinc-50/70 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Device</th>
                  <th className="px-5 py-3">Referrer</th>
                  <th className="px-5 py-3">User Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {clicks.slice(0, 50).map((click) => {
                  const ts = getClickTimestamp(click)
                  return (
                    <tr key={click.id}>
                      <td className="px-5 py-3 whitespace-nowrap text-zinc-700 dark:text-zinc-300">
                        {ts ? ts.toLocaleString() : 'Unknown'}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {click.device_type || 'Desktop'}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-5 py-3 text-zinc-600 dark:text-zinc-400">
                        {click.referrer || 'Direct'}
                      </td>
                      <td className="max-w-sm truncate px-5 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {click.user_agent || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isReportOpen && (
        <ReportLinkModal
          linkId={link.id}
          slug={link.slug}
          onClose={() => setIsReportOpen(false)}
        />
      )}
    </div>
  )
}
