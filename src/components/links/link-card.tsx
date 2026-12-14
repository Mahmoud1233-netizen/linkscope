'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Flag,
  Globe,
  Loader2,
  Pencil,
  QrCode,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import type { LinkRecord } from '@/lib/types'

interface LinkCardProps {
  link: LinkRecord
  origin: string
  isChecking: boolean
  isDeleting: boolean
  onCheckHealth: (link: LinkRecord) => void
  onOpenQr: (link: LinkRecord) => void
  onReport: (link: LinkRecord) => void
  onEdit: (link: LinkRecord) => void
  onDelete: (link: LinkRecord) => void
}

function formatLastChecked(iso: string | null): string {
  if (!iso) return 'Never checked'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Unknown'

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diffSeconds < 60) return 'Just now'
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function LinkCard({
  link,
  origin,
  isChecking,
  isDeleting,
  onCheckHealth,
  onOpenQr,
  onReport,
  onEdit,
  onDelete,
}: LinkCardProps) {
  const [copied, setCopied] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)

  const shortPath = `/s/${link.slug}`
  const shortUrl = origin ? `${origin}${shortPath}` : shortPath

  let hostname = link.original_url
  try {
    hostname = new URL(link.original_url).hostname
  } catch {
    // Keep raw URL if unparseable
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl)
      setCopied(true)
      toast.success('Short link copied to clipboard!')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Unable to copy link.')
    }
  }

  return (
    <article className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:hover:border-zinc-700">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        {/* Left: Thumbnail + Metadata */}
        <div className="flex min-w-0 flex-1 gap-4">
          {link.preview_image && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={link.preview_image}
              alt={link.title ?? hostname}
              onError={() => setImgFailed(true)}
              className="hidden h-20 w-28 shrink-0 rounded-xl border border-zinc-200 object-cover dark:border-zinc-800 sm:block"
            />
          ) : (
            <div className="hidden h-20 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 sm:flex">
              <Globe className="h-5 w-5" />
              <span className="mt-1 max-w-[96px] truncate px-1 text-[10px] font-medium">
                {hostname}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/dashboard/links/${link.id}`}
                className="truncate text-base font-semibold text-zinc-950 transition-colors hover:text-indigo-600 dark:text-zinc-50 dark:hover:text-indigo-400"
              >
                {link.title || hostname}
              </Link>

              {!link.is_active && (
                <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  Inactive
                </span>
              )}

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

              {link.collection && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    borderColor: `${link.collection.color}40`,
                    backgroundColor: `${link.collection.color}15`,
                    color: link.collection.color,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: link.collection.color }}
                  />
                  {link.collection.name}
                </span>
              )}
            </div>

            {/* Short URL + Copy */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={shortPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-500/15 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                {shortPath}
                <ExternalLink className="h-3 w-3" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy short link"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Original URL */}
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              <a
                href={link.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-200"
              >
                {link.original_url}
              </a>
            </p>

            {/* Tags & Notes */}
            {((link.tags && link.tags.length > 0) || link.notes) && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {link.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
                {link.notes && (
                  <span className="truncate text-xs text-zinc-500 italic dark:text-zinc-400">
                    &mdash; {link.notes}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Telemetry & Action Buttons */}
        <div className="flex shrink-0 flex-row flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800/80 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <Link
              href={`/dashboard/links/${link.id}`}
              className="inline-flex items-center gap-1 font-medium text-zinc-900 transition-colors hover:text-indigo-600 dark:text-zinc-100 dark:hover:text-indigo-400"
              title="View link analytics"
            >
              <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
              {link.click_count} {link.click_count === 1 ? 'click' : 'clicks'}
            </Link>
            <span
              className="inline-flex items-center gap-1"
              title={link.last_checked_at ?? 'Never checked'}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatLastChecked(link.last_checked_at)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCheckHealth(link)}
              disabled={isChecking}
              title="Re-check link health"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {isChecking ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-500" />
              ) : (
                <Activity className="h-3.5 w-3.5 text-emerald-500" />
              )}
              <span className="hidden sm:inline">Check</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenQr(link)}
              title="View QR Code"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">QR</span>
            </button>

            <button
              type="button"
              onClick={() => onReport(link)}
              title="Report Issue"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-amber-400 dark:hover:bg-amber-950/30"
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Report</span>
            </button>

            <button
              type="button"
              onClick={() => onEdit(link)}
              title="Edit link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onDelete(link)}
              disabled={isDeleting}
              title="Delete link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-rose-400 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40"
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
