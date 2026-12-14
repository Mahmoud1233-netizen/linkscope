'use client'

import { useState, type FormEvent } from 'react'
import { Flag, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'

const QUICK_REASONS = [
  'Broken or unreachable destination',
  'Spam or misleading redirect',
  'Incorrect Open Graph metadata',
  'Suspicious or unsafe URL',
]

interface ReportLinkModalProps {
  linkId: string
  slug: string
  onClose: () => void
}

export function ReportLinkModal({ linkId, slug, onClose }: ReportLinkModalProps) {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = reason.trim()
    if (trimmed.length < 3) {
      toast.error('Please describe the issue (at least 3 characters).')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          link_id: linkId,
          reason: trimmed,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? 'Failed to submit report.')
        return
      }

      toast.success('Issue reported. An administrator will review it shortly.')
      onClose()
    } catch {
      toast.error('Unable to submit report right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
        onClick={() => !isSubmitting && onClose()}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Report Issue
              </h2>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                /s/{slug}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => !isSubmitting && onClose()}
            aria-label="Close report modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Common reasons
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                    reason === preset
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="report-reason"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Issue details
            </label>
            <textarea
              id="report-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain the problem with this link..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit report'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
