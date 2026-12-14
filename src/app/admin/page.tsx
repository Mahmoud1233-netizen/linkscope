import { redirect } from 'next/navigation'
import { AdminDashboardClient } from '@/components/admin/admin-dashboard'
import { createClient } from '@/lib/supabase/server'

export default async function AdminPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <AdminDashboardClient currentUserId={user.id} />
}
