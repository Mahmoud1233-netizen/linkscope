'use client'

import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { parseTagsInput } from '@/lib/validators'
import type { CollectionRecord, LinkPreviewResult, LinkRecord } from '@/lib/types'

interface LinkFormModalProps {
  collections: CollectionRecord[]
  editingLink?: LinkRecord | null
  onClose: () => void
  onSaved: (link: LinkRecord, mode: 'create' | 'edit') => void
}

export function LinkFormModal({
  collections,
  editingLink,
  onClose,
  onSaved,
}: LinkFormModalProps) {
  const isEditing = Boolean(editingLink)

  const [url, setUrl] = useState(editingLink?.original_url ?? '')
  const [slug, setSlug] = useState(editingLink?.slug ?? '')
  const [title, setTitle] = useState(editingLink?.title ?? '')
  const [description, setDescription] = useState(editingLink?.description ?? '')
  const [collectionId, setCollectionId] = useState(editingLink?.collection_id ?? '')
  const [tagsInput, setTagsInput] = useState((editingLink?.tags ?? []).join(', '))
  const [notes, setNotes] = useState(editingLink?.notes ?? '')
  const [isActive, setIsActive] = useState(editingLink?.is_active ?? true)

  const [preview, setPreview] = useState<LinkPreviewResult | null>(null)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleFetchPreview() {
    const trimmedUrl = url.trim()
    if (!trimmedUrl) {
      toast.error('Please enter a destination URL first.')
      return
    }

    setIsPreviewLoading(true)
    try {
      const response = await fetch('/api/links/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmedUrl }),
      })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? 'Failed to fetch URL preview.')
        return
      }

      const result: LinkPreviewResult = data.preview
      setPreview(result)

      if (result.title && !title.trim()) {
        setTitle(result.title)
      }
      if (result.description && !description.trim()) {
        setDescription(result.description)
      }

      if (result.is_healthy) {
        toast.success(`Preview fetched (HTTP ${result.http_status})`)
      } else {
        toast.warning(
          result.http_status
            ? `Destination returned HTTP ${result.http_status}`
            : 'Destination could not be reached'
        )
      }
    } catch {
      toast.error('Unable to inspect URL right now.')
    } finally {
      setIsPreviewLoading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedUrl = url.trim()
    if (!trimmedUrl) {
      toast.error('Destination URL is required.')
      return
    }

    const parsedTags = parseTagsInput(tagsInput)

    setIsSubmitting(true)
    try {
      const endpoint = isEditing ? `/api/links/${editingLink!.id}` : '/api/links'
      const method = isEditing ? 'PATCH' : 'POST'

      const payload = isEditing
        ? {
            original_url: trimmedUrl,
            slug: slug.trim() || undefined,
            title: title.trim() || null,
            description: description.trim() || null,
            collection_id: collectionId || null,
            tags: parsedTags,
            notes: notes.trim() || null,
            is_active: isActive,
          }
        : {
            original_url: trimmedUrl,
            slug: slug.trim() || undefined,
            collection_id: collectionId || null,
            tags: parsedTags,
            notes: notes.trim() || null,
            title: title.trim() || preview?.title || null,
            description: description.trim() || preview?.description || null,
            preview_image: preview?.preview_image ?? null,
            ...(preview
              ? {
                  http_status: preview.http_status,
                  is_healthy: preview.is_healthy,
                }
              : {}),
          }

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? `Failed to ${isEditing ? 'update' : 'create'} link.`)
        return
      }

      toast.success(
        isEditing ? 'Link updated successfully!' : 'Smart link created!'
      )
      onSaved(data.link, isEditing ? 'edit' : 'create')
    } catch {
      toast.error('Network error while saving link.')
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
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              {isEditing ? 'Edit Smart Link' : 'Add New Link'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {isEditing
                ? 'Update destination details, collection, tags, or availability.'
                : 'Inspect metadata and HTTP health before generating your short link.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => !isSubmitting && onClose()}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Destination URL + Fetch Preview */}
          <div>
            <label
              htmlFor="link-url"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Destination URL
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="link-url"
                type="url"
                required
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  if (!isEditing) setPreview(null)
                }}
                placeholder="https://example.com/article"
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
              />
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleFetchPreview}
                  disabled={isPreviewLoading || !url.trim()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-700 shadow-xs transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {isPreviewLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                      Fetch Preview
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Extracted Metadata Preview Card */}
          {preview && (
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Extracted Metadata Preview
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                    preview.is_healthy
                      ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                      : 'bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                  }`}
                >
                  {preview.is_healthy ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {preview.http_status ? `HTTP ${preview.http_status}` : 'Unreachable'}
                </span>
              </div>

              <div className="mt-3 flex gap-3">
                {preview.preview_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.preview_image}
                    alt={preview.title ?? 'URL preview'}
                    className="h-16 w-24 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
                    <Globe className="h-5 w-5" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {preview.title || 'No title found'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                    {preview.description || 'No Open Graph or meta description detected.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Custom Slug + Collection */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="link-slug"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Custom slug{' '}
                {!isEditing && <span className="text-xs text-zinc-400">(optional)</span>}
              </label>
              <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50/80 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950/70">
                <span className="pl-3 font-mono text-xs text-zinc-400">/s/</span>
                <input
                  id="link-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-6-char"
                  className="w-full bg-transparent py-2.5 pr-3 pl-1 font-mono text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="link-collection"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Collection
              </label>
              <select
                id="link-collection"
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
              >
                <option value="">Unassigned</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title (editable for create/edit) */}
          <div>
            <label
              htmlFor="link-title"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Title <span className="text-xs text-zinc-400">(auto-extracted if blank)</span>
            </label>
            <input
              id="link-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Page or campaign title"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            />
          </div>

          {/* Tags */}
          <div>
            <label
              htmlFor="link-tags"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tags <span className="text-xs text-zinc-400">(comma-separated)</span>
            </label>
            <input
              id="link-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="launch, docs, q4-campaign"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            />
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="link-notes"
              className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Notes <span className="text-xs text-zinc-400">(optional)</span>
            </label>
            <textarea
              id="link-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Internal context for your team"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            />
          </div>

          {isEditing && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Link Active
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Inactive short links redirect visitors to the 404 page.
                </p>
              </div>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isEditing ? 'Saving...' : 'Creating...'}
                </>
              ) : isEditing ? (
                'Save changes'
              ) : (
                'Create short link'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
