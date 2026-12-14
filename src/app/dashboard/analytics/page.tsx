import { redirect } from 'next/navigation'
import { AnalyticsDashboard } from '@/components/analytics/analytics-dashboard'
import { fetchUserAnalyticsData } from '@/lib/dashboard-data'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardAnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { links, clicks } = await fetchUserAnalyticsData(user.id)

  return <AnalyticsDashboard mode="analytics" links={links} clicks={clicks} />
}
