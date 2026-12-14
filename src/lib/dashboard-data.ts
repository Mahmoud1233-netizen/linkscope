import { createClient } from '@/lib/supabase/server'
import type { LinkClickRecord, LinkRecord } from '@/lib/types'

export async function fetchUserAnalyticsData(userId: string): Promise<{
  links: LinkRecord[]
  clicks: LinkClickRecord[]
}> {
  const supabase = await createClient()

  const { data: linksData } = await supabase
    .from('links')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  const links: LinkRecord[] = linksData ?? []
  if (links.length === 0) {
    return { links: [], clicks: [] }
  }

  const linkIds = links.map((link) => link.id)
  const { data: clicksData } = await supabase
    .from('link_clicks')
    .select('*')
    .in('link_id', linkIds)

  return {
    links,
    clicks: clicksData ?? [],
  }
}

export async function fetchSingleLinkAnalyticsData(
  userId: string,
  linkId: string
): Promise<{
  link: LinkRecord | null
  clicks: LinkClickRecord[]
}> {
  const supabase = await createClient()

  const { data: link } = await supabase
    .from('links')
    .select('*')
    .eq('id', linkId)
    .eq('user_id', userId)
    .maybeSingle()

  if (!link) {
    return { link: null, clicks: [] }
  }

  let collection = null
  if (link.collection_id) {
    const { data: col } = await supabase
      .from('collections')
      .select('id, name, color')
      .eq('id', link.collection_id)
      .eq('user_id', userId)
      .maybeSingle()
    collection = col ?? null
  }

  const { data: clicksData } = await supabase
    .from('link_clicks')
    .select('*')
    .eq('link_id', link.id)

  const clicks: LinkClickRecord[] = (clicksData ?? []).sort((a, b) => {
    const tA = new Date(a.clicked_at ?? a.created_at ?? 0).getTime()
    const tB = new Date(b.clicked_at ?? b.created_at ?? 0).getTime()
    return tB - tA
  })

  return {
    link: { ...link, collection },
    clicks,
  }
}
