import { redirect } from 'next/navigation'
import { DashboardShell, type DashboardUser } from '@/components/dashboard/dashboard-shell'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, role')
    .eq('id', user.id)
    .maybeSingle()

  const metadataFullName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : ''
  const metadataAvatar =
    typeof user.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null

  const dashboardUser: DashboardUser = {
    displayName:
      profile?.full_name ||
      metadataFullName ||
      user.email?.split('@')[0] ||
      'LinkScope User',
    email: user.email ?? '',
    avatarUrl: profile?.avatar_url ?? metadataAvatar,
    isAdmin: profile?.role === 'admin',
  }

  return <DashboardShell user={dashboardUser}>{children}</DashboardShell>
}
