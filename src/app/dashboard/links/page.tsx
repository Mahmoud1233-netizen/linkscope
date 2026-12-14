'use client'

import { useCallback, useEffect, useState } from 'react'
import { Link2, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { LinkCard } from '@/components/links/link-card'
import { LinkFormModal } from '@/components/links/link-form-modal'
import { QrCodeModal } from '@/components/links/qr-code-modal'
import { ReportLinkModal } from '@/components/links/report-link-modal'
import type { CollectionRecord, LinkRecord } from '@/lib/types'

type HealthFilter = 'all' | 'healthy' | 'broken'
type SortOrder = 'newest' | 'clicks'

export default function MyLinksPage() {
  const [links, setLinks] = useState<LinkRecord[]>([])
  const [collections, setCollections] = useState<CollectionRecord[]>([])
  const [origin, setOrigin] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [collectionFilter, setCollectionFilter] = useState('all')
  const [healthFilter, setHealthFilter] = useState<HealthFilter>('all')
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [filtersInitialized, setFiltersInitialized] = useState(false)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingLink, setEditingLink] = useState<LinkRecord | null>(null)
  const [qrLink, setQrLink] = useState<LinkRecord | null>(null)
  const [reportingLink, setReportingLink] = useState<LinkRecord | null>(null)
  const [checkingId, setCheckingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    setOrigin(window.location.origin)
    const params = new URLSearchParams(window.location.search)
    const initialCollection = params.get('collectionId')
    if (initialCollection) {
      setCollectionFilter(initialCollection)
    }
    const initialHealth = params.get('health')
    if (initialHealth === 'healthy' || initialHealth === 'broken') {
      setHealthFilter(initialHealth)
    }
    setFiltersInitialized(true)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
    }, 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadCollections = useCallback(async () => {
    try {
      const response = await fetch('/api/collections')
      const data = await response.json()
      if (response.ok) {
        setCollections(data.collections ?? [])
      }
    } catch {
      // Non-blocking: links still load even if collections request fails
    }
  }, [])

  const loadLinks = useCallback(async () => {
    if (!filtersInitialized) return

    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (debouncedSearch) params.set('q', debouncedSearch)
      if (collectionFilter !== 'all') params.set('collectionId', collectionFilter)
      if (healthFilter !== 'all') params.set('health', healthFilter)
      params.set('sort', sortOrder)

      const response = await fetch(`/api/links?${params.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? 'Failed to load links.')
        return
      }

      setLinks(data.links ?? [])
    } catch {
      toast.error('Unable to fetch links from server.')
    } finally {
      setIsLoading(false)
    }
  }, [collectionFilter, debouncedSearch, filtersInitialized, healthFilter, sortOrder])

  useEffect(() => {
    loadCollections()
  }, [loadCollections])

  useEffect(() => {
    loadLinks()
  }, [loadLinks])

  async function handleCheckHealth(link: LinkRecord) {
    setCheckingId(link.id)
    try {
      const response = await fetch(`/api/links/${link.id}/check`, {
        method: 'POST',
      })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? 'Health check failed.')
        return
      }

      const updated: LinkRecord = data.link
      setLinks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))

      if (updated.is_healthy) {
        toast.success(`Link is healthy (HTTP ${updated.http_status})`)
      } else {
        toast.error(
          updated.http_status
            ? `Broken link detected (HTTP ${updated.http_status})`
            : 'Destination unreachable'
        )
      }
    } catch {
      toast.error('Unable to run health check.')
    } finally {
      setCheckingId(null)
    }
  }

  async function handleDelete(link: LinkRecord) {
    setDeletingId(link.id)
    try {
      const response = await fetch(`/api/links/${link.id}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error ?? 'Failed to delete link.')
        return
      }

      setLinks((prev) => prev.filter((item) => item.id !== link.id))
      toast.success(`Deleted /s/${link.slug}`)
    } catch {
      toast.error('Unable to delete link.')
    } finally {
      setDeletingId(null)
    }
  }

  function handleSaved(saved: LinkRecord, mode: 'create' | 'edit') {
    if (mode === 'create') {
      setLinks((prev) => [saved, ...prev])
    } else {
      setLinks((prev) => prev.map((item) => (item.id === saved.id ? saved : item)))
    }
    setIsFormOpen(false)
    setEditingLink(null)
  }

  function resetFilters() {
    setSearchInput('')
    setDebouncedSearch('')
    setCollectionFilter('all')
    setHealthFilter('all')
    setSortOrder('newest')
  }

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    collectionFilter !== 'all' ||
    healthFilter !== 'all'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            My Links
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Create smart short links, inspect Open Graph metadata, and monitor uptime health.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingLink(null)
            setIsFormOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          Add New Link
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, URL, slug, or #tag..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 py-2 pr-3.5 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by collection"
              value={collectionFilter}
              onChange={(e) => setCollectionFilter(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            >
              <option value="all">All Collections</option>
              <option value="none">Unassigned</option>
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by health status"
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value as HealthFilter)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
            >
              <option value="all">All Health</option>
              <option value="healthy">Healthy</option>
              <option value="broken">Broken</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
              <select
                aria-label="Sort links"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 py-2 pr-3 pl-8 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50"
              >
                <option value="newest">Newest</option>
                <option value="clicks">Most Clicked</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Links List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : links.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/75 p-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Link2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {hasActiveFilters ? 'No matching links found' : 'No smart links yet'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            {hasActiveFilters
              ? 'Try clearing or adjusting your search query, collection, or health filter.'
              : 'Shorten your first URL to automatically extract Open Graph previews and monitor link health.'}
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingLink(null)
                  setIsFormOpen(true)
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Plus className="h-4 w-4" />
                Create your first link
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link) => (
            <LinkCard
              key={link.id}
              link={link}
              origin={origin}
              isChecking={checkingId === link.id}
              isDeleting={deletingId === link.id}
              onCheckHealth={handleCheckHealth}
              onOpenQr={setQrLink}
              onReport={setReportingLink}
              onEdit={(item) => {
                setEditingLink(item)
                setIsFormOpen(true)
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Link Modal */}
      {isFormOpen && (
        <LinkFormModal
          collections={collections}
          editingLink={editingLink}
          onClose={() => {
            setIsFormOpen(false)
            setEditingLink(null)
          }}
          onSaved={handleSaved}
        />
      )}

      {/* QR Code Modal */}
      {qrLink && (
        <QrCodeModal
          slug={qrLink.slug}
          title={qrLink.title}
          shortUrl={`${origin}/s/${qrLink.slug}`}
          onClose={() => setQrLink(null)}
        />
      )}

      {/* Report Issue Modal */}
      {reportingLink && (
        <ReportLinkModal
          linkId={reportingLink.id}
          slug={reportingLink.slug}
          onClose={() => setReportingLink(null)}
        />
      )}
    </div>
  )
}
