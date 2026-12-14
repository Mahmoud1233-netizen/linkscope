import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAuthenticatedUser } from '@/lib/api-helpers'
import { createReportSchema } from '@/lib/validators'

export async function POST(request: Request) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const parsed = createReportSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const { data: link } = await supabase
    .from('links')
    .select('id')
    .eq('id', parsed.data.link_id)
    .maybeSingle()

  if (!link) {
    return NextResponse.json({ error: 'Target link not found' }, { status: 404 })
  }

  const { data: report, error } = await supabase
    .from('reports')
    .insert({
      link_id: parsed.data.link_id,
      reported_by: user.id,
      reason: parsed.data.reason,
      status: 'pending',
    })
    .select('*')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ report }, { status: 201 })
}
