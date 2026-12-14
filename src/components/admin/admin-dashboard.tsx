'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Flag,
  Link2,
  Loader2,
  Power,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import type {
  AdminUserRecord,
  LinkRecord,
  ReportRecord,
  ReportStatus,
} from '@/lib/types'

type AdminTab = 'users' | 'links' | 'reports'
type AdminLinkFilter = 'all' | 'broken' | 'inactive'
type AdminReportFilter = 'all' | 'pending' | 'resolved' | 'dismissed'

interface AdminLinkItem extends LinkRecord {
  owner?: {
    id: string
    full_name: string | null
    email: string | null
  } | null
}

interface AdminOverviewData {
  stats: {
    totalUsers: number
    totalLinks: number
    totalClicks: number
    pendingReports: number
  }
  users: AdminUserRecord[]
  links: AdminLinkItem[]
  reports: ReportRecord[]
}

export function AdminDashboardClient({ currentUserId }: { currentUserId: string }) {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [searchQuery, setSearchQuery] = useState('')
  const [linkFilter, setLinkFilter] = useState<AdminLinkFilter>('all')
  const [reportFilter, setReportFilter] = useState<AdminReportFilter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadOverview = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/overview')
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to load admin overview.')
        return
      }
      setData(payload)
    } catch {
      toast.error('Unable to connect to admin API.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  async function handleToggleUserRole(targetUser: AdminUserRecord) {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin'
    setBusyId(targetUser.id)
    try {
      const response = await fetch(`/api/admin/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to update user role.')
        return
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) =>
                u.id === targetUser.id ? { ...u, role: nextRole } : u
              ),
            }
          : prev
      )
      toast.success(`Updated ${targetUser.email ?? 'user'} role to ${nextRole}.`)
    } catch {
      toast.error('Failed to update user role.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleUserStatus(targetUser: AdminUserRecord) {
    const nextStatus = targetUser.status === 'suspended' ? 'active' : 'suspended'
    setBusyId(targetUser.id)
    try {
      const response = await fetch(`/api/admin/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to update user status.')
        return
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) =>
                u.id === targetUser.id ? { ...u, status: nextStatus } : u
              ),
            }
          : prev
      )
      toast.success(`User status set to ${nextStatus}.`)
    } catch {
      toast.error('Failed to update user status.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleLinkActive(link: AdminLinkItem) {
    const nextActive = !link.is_active
    setBusyId(link.id)
    try {
      const response = await fetch(`/api/admin/links/${link.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextActive }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to update link.')
        return
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              links: prev.links.map((item) =>
                item.id === link.id ? { ...item, is_active: nextActive } : item
              ),
            }
          : prev
      )
      toast.success(
        nextActive ? `Activated /s/${link.slug}` : `Deactivated /s/${link.slug}`
      )
    } catch {
      toast.error('Unable to update link state.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteLink(link: AdminLinkItem) {
    setBusyId(link.id)
    try {
      const response = await fetch(`/api/admin/links/${link.id}`, {
        method: 'DELETE',
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to delete link.')
        return
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              stats: {
                ...prev.stats,
                totalLinks: Math.max(0, prev.stats.totalLinks - 1),
              },
              links: prev.links.filter((item) => item.id !== link.id),
            }
          : prev
      )
      toast.success(`Deleted /s/${link.slug}`)
    } catch {
      toast.error('Unable to delete link.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleUpdateReportStatus(report: ReportRecord, status: ReportStatus) {
    setBusyId(report.id)
    try {
      const response = await fetch(`/api/admin/reports/${report.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(payload.error ?? 'Failed to update report status.')
        return
      }
      setData((prev) => {
        if (!prev) return prev
        const updatedReports = prev.reports.map((item) =>
          item.id === report.id ? { ...item, status } : item
        )
        return {
          ...prev,
          stats: {
            ...prev.stats,
            pendingReports: updatedReports.filter((r) => r.status === 'pending').length,
          },
          reports: updatedReports,
        }
      })
      toast.success(`Report marked as ${status}.`)
    } catch {
      toast.error('Unable to update report.')
    } finally {
      setBusyId(null)
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredUsers = (data?.users ?? []).filter((user) => {
    if (!normalizedQuery) return true
    return (
      (user.full_name ?? '').toLowerCase().includes(normalizedQuery) ||
      (user.email ?? '').toLowerCase().includes(normalizedQuery) ||
      user.role.toLowerCase().includes(normalizedQuery)
    )
  })

  const filteredLinks = (data?.links ?? []).filter((link) => {
    if (linkFilter === 'broken' && link.is_healthy !== false) return false
    if (linkFilter === 'inactive' && link.is_active !== false) return false
    if (!normalizedQuery) return true
    return (
      link.slug.toLowerCase().includes(normalizedQuery) ||
      link.original_url.toLowerCase().includes(normalizedQuery) ||
      (link.title ?? '').toLowerCase().includes(normalizedQuery) ||
      (link.owner?.email ?? '').toLowerCase().includes(normalizedQuery)
    )
  })

  const filteredReports = (data?.reports ?? []).filter((report) => {
    if (reportFilter !== 'all' && report.status !== reportFilter) return false
    if (!normalizedQuery) return true
    return (
      report.reason.toLowerCase().includes(normalizedQuery) ||
      (report.link?.slug ?? '').toLowerCase().includes(normalizedQuery) ||
      (report.reporter?.email ?? '').toLowerCase().includes(normalizedQuery)
    )
  })

  const statCards = [
    {
      label: 'Total Users',
      value: data?.stats.totalUsers ?? 0,
      icon: Users,
      tone: 'text-indigo-600 bg-indigo-500/10 dark:text-indigo-400 dark:bg-indigo-500/15',
    },
    {
      label: 'Total Platform Links',
      value: data?.stats.totalLinks ?? 0,
      icon: Link2,
      tone: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-400 dark:bg-cyan-500/15',
    },
    {
      label: 'Total Platform Clicks',
      value: data?.stats.totalClicks ?? 0,
      icon: BarChart3,
      tone: 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-500/15',
    },
    {
      label: 'Pending Reports',
      value: data?.stats.pendingReports ?? 0,
      icon: Flag,
      tone: 'text-amber-600 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-500/15',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Shield className="h-3.5 w-3.5" />
            Admin Control Center
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Manage user roles, audit platform link activity, and resolve submitted reports.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          disabled={isLoading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 shadow-xs transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh data
        </button>
      </div>

      {/* Platform KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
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
                {card.value.toLocaleString()}
              </p>
            </div>
          )
        })}
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Admin sections">
          {(
            [
              { id: 'users', label: 'Users Management', count: data?.users.length ?? 0 },
              {
                id: 'links',
                label: 'All Links & Activity',
                count: data?.links.length ?? 0,
              },
              {
                id: 'reports',
                label: 'Reports & Issues',
                count: data?.reports.length ?? 0,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeTab === tab.id
                    ? 'bg-white/20 text-white dark:bg-zinc-950/15 dark:text-zinc-950'
                    : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === 'links' && (
            <select
              aria-label="Filter platform links"
              value={linkFilter}
              onChange={(e) => setLinkFilter(e.target.value as AdminLinkFilter)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all">All Links</option>
              <option value="broken">Broken Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          )}

          {activeTab === 'reports' && (
            <select
              aria-label="Filter reports"
              value={reportFilter}
              onChange={(e) => setReportFilter(e.target.value as AdminReportFilter)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
          )}

          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter current tab..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-8 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {isLoading && !data ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </div>
      ) : activeTab === 'users' ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          {filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No matching users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200/80 bg-zinc-50/70 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    {filteredUsers.some((u) => u.status !== null) && (
                      <th className="px-5 py-3">Status</th>
                    )}
                    <th className="px-5 py-3 text-right">Links</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {filteredUsers.map((user) => {
                    const isSelf = user.id === currentUserId
                    const hasStatusColumn = filteredUsers.some((u) => u.status !== null)
                    return (
                      <tr
                        key={user.id}
                        className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-zinc-950 dark:text-zinc-50">
                            {user.full_name || 'Unnamed User'}
                            {isSelf && (
                              <span className="ml-2 text-xs text-indigo-500">(You)</span>
                            )}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {user.email || user.id}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                              user.role === 'admin'
                                ? 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400'
                                : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        {hasStatusColumn && (
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                user.status === 'suspended'
                                  ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                                  : 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                              }`}
                            >
                              {user.status ?? 'active'}
                            </span>
                          </td>
                        )}
                        <td className="px-5 py-3.5 text-right font-mono text-zinc-700 dark:text-zinc-300">
                          {user.link_count}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === user.id || isSelf}
                              onClick={() => handleToggleUserRole(user)}
                              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              {user.role === 'admin' ? 'Demote to User' : 'Make Admin'}
                            </button>
                            {user.status !== null && (
                              <button
                                type="button"
                                disabled={busyId === user.id || isSelf}
                                onClick={() => handleToggleUserStatus(user)}
                                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                              >
                                {user.status === 'suspended' ? 'Activate' : 'Suspend'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'links' ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          {filteredLinks.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No matching links found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200/80 bg-zinc-50/70 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Short Link &amp; Destination</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3">Health</th>
                    <th className="px-5 py-3 text-right">Clicks</th>
                    <th className="px-5 py-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {filteredLinks.map((link) => (
                    <tr
                      key={link.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                    >
                      <td className="max-w-xs px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <a
                            href={`/s/${link.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            /s/{link.slug}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          {!link.is_active && (
                            <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {link.original_url}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-600 dark:text-zinc-400">
                        {link.owner?.email || link.owner?.full_name || link.user_id}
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
                      <td className="px-5 py-3.5 text-right font-mono text-zinc-700 dark:text-zinc-300">
                        {(link.click_count ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === link.id}
                            onClick={() => handleToggleLinkActive(link)}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Power className="h-3 w-3" />
                            {link.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === link.id}
                            onClick={() => handleDeleteLink(link)}
                            aria-label={`Delete /s/${link.slug}`}
                            className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
          {filteredReports.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No reports match this filter.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          report.status === 'pending'
                            ? 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                            : report.status === 'resolved'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {report.status}
                      </span>
                      {report.link ? (
                        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          /s/{report.link.slug}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-400">Deleted link</span>
                      )}
                      <span className="text-xs text-zinc-400">
                        {new Date(report.created_at).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {report.reason}
                    </p>

                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      Reported by:{' '}
                      {report.reporter?.email ||
                        report.reporter?.full_name ||
                        report.reported_by}
                      {report.link?.original_url
                        ? ` · Target: ${report.link.original_url}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {report.status !== 'resolved' && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => handleUpdateReportStatus(report, 'resolved')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Resolve
                      </button>
                    )}
                    {report.status !== 'dismissed' && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => handleUpdateReportStatus(report, 'dismissed')}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Dismiss
                      </button>
                    )}
                    {report.status !== 'pending' && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => handleUpdateReportStatus(report, 'pending')}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
