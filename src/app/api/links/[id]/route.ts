import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAuthenticatedUser } from '@/lib/api-helpers'
import { assertSafePublicUrl, SsrfBlockedError } from '@/lib/link-intelligence'
import type { CollectionSummary } from '@/lib/types'
import { updateLinkSchema } from '@/lib/validators'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const { id } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const parsed = updateLinkSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const input = parsed.data

  if (input.original_url) {
    try {
      await assertSafePublicUrl(input.original_url)
    } catch (error) {
      if (error instanceof SsrfBlockedError) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      return NextResponse.json({ error: 'Invalid destination URL' }, { status: 400 })
    }
  }

  if (input.collection_id) {
    const { data: collection, error: collectionError } = await supabase
      .from('collections')
      .select('id')
      .eq('id', input.collection_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (collectionError || !collection) {
      return NextResponse.json(
        { error: 'Selected collection was not found.' },
        { status: 404 }
      )
    }
  }

  const { data: updated, error: updateError } = await supabase
    .from('links')
    .update(input)
    .eq('id', id)
    .eq('user_id', user.id)
    .select('*')
    .maybeSingle()

  if (updateError) {
    if (updateError.code === '23505') {
      return NextResponse.json(
        { error: 'That slug is already taken.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  if (!updated) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 })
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

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const { id } = await context.params

  const { data: deleted, error } = await supabase
    .from('links')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!deleted) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
