import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAuthenticatedUser } from '@/lib/api-helpers'
import { createCollectionSchema } from '@/lib/validators'

export async function GET() {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const [collectionsResult, linksResult] = await Promise.all([
    supabase
      .from('collections')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('links')
      .select('collection_id')
      .eq('user_id', user.id)
      .not('collection_id', 'is', null),
  ])

  if (collectionsResult.error) {
    return NextResponse.json(
      { error: collectionsResult.error.message },
      { status: 500 }
    )
  }

  const countMap = new Map<string, number>()
  for (const row of linksResult.data ?? []) {
    if (row.collection_id) {
      countMap.set(row.collection_id, (countMap.get(row.collection_id) ?? 0) + 1)
    }
  }

  const collections = (collectionsResult.data ?? []).map((col) => ({
    ...col,
    link_count: countMap.get(col.id) ?? 0,
  }))

  return NextResponse.json({ collections })
}

export async function POST(request: Request) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const parsed = createCollectionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const { data: collection, error } = await supabase
    .from('collections')
    .insert({
      user_id: user.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      color: parsed.data.color,
    })
    .select('*')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(
    { collection: { ...collection, link_count: 0 } },
    { status: 201 }
  )
}
