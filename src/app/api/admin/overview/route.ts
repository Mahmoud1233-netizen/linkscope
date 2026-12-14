import { NextResponse } from 'next/server'
import { requireAdminUser } from '@/lib/api-helpers'
import type { AdminUserRecord, LinkRecord, ReportRecord } from '@/lib/types'

export async function GET() {
  const { supabase, user, forbiddenResponse } = await requireAdminUser()
  if (!user) return forbiddenResponse

  const [profilesResult, linksResult, reportsResult] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('links').select('*').order('created_at', { ascending: false }),
    supabase.from('reports').select('*').order('created_at', { ascending: false }),
  ])

  const profiles = profilesResult.data ?? []
  const links: LinkRecord[] = linksResult.data ?? []
  const rawReports = reportsResult.data ?? []

  const linkCountByUser = new Map<string, number>()
  const linkById = new Map<string, LinkRecord>()
  for (const link of links) {
    linkById.set(link.id, link)
    linkCountByUser.set(link.user_id, (linkCountByUser.get(link.user_id) ?? 0) + 1)
  }

  const profileById = new Map<
    string,
    { id: string; full_name: string | null; email: string | null }
  >()
  const users: AdminUserRecord[] = profiles.map((p) => {
    profileById.set(p.id, {
      id: p.id,
      full_name: p.full_name ?? null,
      email: p.email ?? null,
    })
    return {
      id: p.id,
      full_name: p.full_name ?? null,
      email: p.email ?? null,
      role: p.role ?? 'user',
      status: p.status ?? null,
      created_at: p.created_at ?? null,
      link_count: linkCountByUser.get(p.id) ?? 0,
    }
  })

  const reports: ReportRecord[] = rawReports.map((r) => {
    const targetLink = linkById.get(r.link_id)
    const reporter = profileById.get(r.reported_by)
    return {
      ...r,
      link: targetLink
        ? {
            id: targetLink.id,
            slug: targetLink.slug,
            title: targetLink.title,
            original_url: targetLink.original_url,
            is_active: targetLink.is_active,
          }
        : null,
      reporter: reporter ?? null,
    }
  })

  const totalClicks = links.reduce((sum, item) => sum + (item.click_count ?? 0), 0)
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      totalLinks: links.length,
      totalClicks,
      pendingReports: pendingReportsCount,
    },
    users,
    links: links.map((link) => ({
      ...link,
      owner: profileById.get(link.user_id) ?? null,
    })),
    reports,
  })
}
