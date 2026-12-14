import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAdminUser } from '@/lib/api-helpers'
import { adminUpdateReportSchema } from '@/lib/validators'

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

  const parsed = adminUpdateReportSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const { data: updated, error } = await supabase
    .from('reports')
    .update({ status: parsed.data.status })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!updated) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 })
  }

  return NextResponse.json({ report: updated })
}
