import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAdminUser } from '@/lib/api-helpers'
import { adminUpdateLinkSchema } from '@/lib/validators'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, forbiddenResponse } = await requireAdminUser()
  if (!user) return forbiddenResponse

  const { id } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const parsed = adminUpdateLinkSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const { data: updated, error } = await supabase
    .from('links')
    .update({ is_active: parsed.data.is_active })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!updated) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 })
  }

  return NextResponse.json({ link: updated })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { supabase, user, forbiddenResponse } = await requireAdminUser()
  if (!user) return forbiddenResponse

  const { id } = await context.params

  const { data: deleted, error } = await supabase
    .from('links')
    .delete()
    .eq('id', id)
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
