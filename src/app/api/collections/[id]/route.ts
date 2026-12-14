import { NextResponse } from 'next/server'
import { requireAuthenticatedUser } from '@/lib/api-helpers'

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const { id } = await context.params

  const { data: deleted, error } = await supabase
    .from('collections')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!deleted) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
