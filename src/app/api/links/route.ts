import { NextResponse, type NextRequest } from 'next/server'
import { nanoid } from 'nanoid'
import { getZodErrorMessage, requireAuthenticatedUser } from '@/lib/api-helpers'
import {
  analyzeUrl,
  assertSafePublicUrl,
  SsrfBlockedError,
} from '@/lib/link-intelligence'
import type { CollectionSummary, LinkRecord } from '@/lib/types'
import { createLinkSchema } from '@/lib/validators'

export async function GET(request: NextRequest) {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  const searchParams = request.nextUrl.searchParams
  const q = searchParams.get('q')?.trim().toLowerCase() ?? ''
  const collectionId = searchParams.get('collectionId')?.trim() ?? ''
  const health = searchParams.get('health')?.trim() ?? 'all'
  const sort = searchParams.get('sort')?.trim() ?? 'newest'

  let linksQuery = supabase
    .from('links')
    .select('*')
    .eq('user_id', user.id)

  if (collectionId && collectionId !== 'all') {
    if (collectionId === 'none') {
      linksQuery = linksQuery.is('collection_id', null)
    } else {
      linksQuery = linksQuery.eq('collection_id', collectionId)
    }
  }

  if (health === 'healthy') {
    linksQuery = linksQuery.eq('is_healthy', true)
  } else if (health === 'broken') {
    linksQuery = linksQuery.eq('is_healthy', false)
  }

  if (sort === 'clicks') {
    linksQuery = linksQuery
      .order('click_count', { ascending: false })
      .order('created_at', { ascending: false })
  } else if (sort === 'oldest') {
    linksQuery = linksQuery.order('created_at', { ascending: true })
  } else {
    linksQuery = linksQuery.order('created_at', { ascending: false })
  }

  const [linksResult, collectionsResult] = await Promise.all([
    linksQuery,
    supabase
      .from('collections')
      .select('id, name, color')
      .eq('user_id', user.id),
  ])

  if (linksResult.error) {
    return NextResponse.json(
      { error: linksResult.error.message },
      { status: 500 }
    )
  }

  const collectionMap = new Map<string, CollectionSummary>()
  for (const col of collectionsResult.data ?? []) {
    collectionMap.set(col.id, col)
  }

  let links: LinkRecord[] = (linksResult.data ?? []).map((row) => ({
    ...row,
    collection: row.collection_id ? (collectionMap.get(row.collection_id) ?? null) : null,
  }))

  if (q) {
    links = links.filter((link) => {
      const haystacks = [
        link.title ?? '',
        link.original_url,
        link.slug,
        link.notes ?? '',
        ...(link.tags ?? []),
      ]
      return haystacks.some((item) => item.toLowerCase().includes(q))
    })
  }

  return NextResponse.json({ links })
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

  const parsed = createLinkSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  const input = parsed.data

  try {
    await assertSafePublicUrl(input.original_url)
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Invalid destination URL' }, { status: 400 })
  }

  let collectionSummary: CollectionSummary | null = null
  if (input.collection_id) {
    const { data: collection, error: collectionError } = await supabase
      .from('collections')
      .select('id, name, color')
      .eq('id', input.collection_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (collectionError || !collection) {
      return NextResponse.json(
        { error: 'Selected collection was not found.' },
        { status: 404 }
      )
    }
    collectionSummary = collection
  }

  const hasPrefetchedMetadata =
    input.http_status !== undefined || input.is_healthy !== undefined

  let analyzed: Awaited<ReturnType<typeof analyzeUrl>> | null = null
  if (!hasPrefetchedMetadata) {
    try {
      analyzed = await analyzeUrl(input.original_url)
    } catch (error) {
      if (error instanceof SsrfBlockedError) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      analyzed = {
        http_status: null,
        is_healthy: false,
        title: null,
        description: null,
        preview_image: null,
        final_url: input.original_url,
      }
    }
  }

  if (input.slug) {
    const { data: existingSlug } = await supabase
      .from('links')
      .select('id')
      .eq('slug', input.slug)
      .maybeSingle()

    if (existingSlug) {
      return NextResponse.json(
        { error: 'This custom slug is already in use. Please choose another.' },
        { status: 409 }
      )
    }
  }

  const maxAttempts = input.slug ? 1 : 5
  const nowIso = new Date().toISOString()

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const slug = input.slug ?? nanoid(6)

    const { data: inserted, error: insertError } = await supabase
      .from('links')
      .insert({
        user_id: user.id,
        collection_id: input.collection_id ?? null,
        slug,
        original_url: input.original_url,
        title: input.title ?? analyzed?.title ?? null,
        description: input.description ?? analyzed?.description ?? null,
        preview_image: input.preview_image ?? analyzed?.preview_image ?? null,
        tags: input.tags ?? [],
        notes: input.notes ?? null,
        is_active: true,
        click_count: 0,
        http_status: input.http_status ?? analyzed?.http_status ?? null,
        is_healthy: input.is_healthy ?? analyzed?.is_healthy ?? false,
        last_checked_at: nowIso,
      })
      .select('*')
      .single()

    if (!insertError && inserted) {
      return NextResponse.json(
        {
          link: {
            ...inserted,
            collection: collectionSummary,
          },
        },
        { status: 201 }
      )
    }

    // Retry on generated slug uniqueness collision (Postgres error 23505)
    if (insertError?.code === '23505' && !input.slug && attempt < maxAttempts - 1) {
      continue
    }

    if (insertError?.code === '23505') {
      return NextResponse.json(
        { error: 'Slug already exists. Please choose another.' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: insertError?.message ?? 'Failed to create link' },
      { status: 500 }
    )
  }

  return NextResponse.json(
    { error: 'Could not generate a unique slug. Please try again.' },
    { status: 500 }
  )
}
