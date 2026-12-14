import { NextResponse } from 'next/server'
import { requireAuthenticatedUser } from '@/lib/api-helpers'
import { checkUrlHealth, SsrfBlockedError } from '@/lib/link-intelligence'
import type { CollectionSummary } from '@/lib/types'

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const { id } = await context.params

  const { data: existing, error: fetchError } = await supabase
    .from('links')
    .select('id, original_url, collection_id')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  if (!existing) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 })
  }

  let health: { http_status: number | null; is_healthy: boolean }
  try {
    health = await checkUrlHealth(existing.original_url)
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    health = { http_status: null, is_healthy: false }
  }

  const { data: updated, error: updateError } = await supabase
    .from('links')
    .update({
      http_status: health.http_status,
      is_healthy: health.is_healthy,
      last_checked_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('*')
    .single()

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  let collection: CollectionSummary | null = null
  if (updated.collection_id) {
    const { data: col } = await supabase
      .from('collections')
      .select('id, name, color')
      .eq('id', updated.collection_id)
      .eq('user_id', user.id)
      .maybeSingle()
    collection = col ?? null
  }

  return NextResponse.json({
    link: {
      ...updated,
      collection,
    },
  })
}
