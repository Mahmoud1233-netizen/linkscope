import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAdminUser } from '@/lib/api-helpers'
import { adminUpdateUserSchema } from '@/lib/validators'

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

  const parsed = adminUpdateUserSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  if (parsed.data.role === undefined && parsed.data.status === undefined) {
    return NextResponse.json(
      { error: 'Provide role or status to update' },
      { status: 400 }
    )
  }

  if (id === user.id && parsed.data.role && parsed.data.role !== 'admin') {
    return NextResponse.json(
      { error: 'You cannot remove your own admin role.' },
      { status: 400 }
    )
  }

  const updatePayload: Record<string, string> = {}
  if (parsed.data.role) updatePayload.role = parsed.data.role
  if (parsed.data.status) updatePayload.status = parsed.data.status

  const { data: updated, error } = await supabase
    .from('profiles')
    .update(updatePayload)
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!updated) {
    return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
  }

  return NextResponse.json({ user: updated })
}
