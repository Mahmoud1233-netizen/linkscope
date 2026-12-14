import { notFound, redirect } from 'next/navigation'
import { SingleLinkAnalytics } from '@/components/analytics/single-link-analytics'
import { fetchSingleLinkAnalyticsData } from '@/lib/dashboard-data'
import { createClient } from '@/lib/supabase/server'

export default async function LinkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { id } = await params
  const { link, clicks } = await fetchSingleLinkAnalyticsData(user.id, id)

  if (!link) {
    notFound()
  }

  return <SingleLinkAnalytics initialLink={link} clicks={clicks} />
}
