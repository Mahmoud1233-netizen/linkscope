import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

type DeviceType = 'Mobile' | 'Tablet' | 'Desktop'

function parseDeviceType(userAgent: string): DeviceType {
  if (!userAgent) return 'Desktop'
  const ua = userAgent.toLowerCase()

  if (
    /ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)
  ) {
    return 'Tablet'
  }

  if (
    /mobile|iphone|ipod|blackberry|opera mini|iemobile|wpdesktop|android.*mobile/.test(
      ua
    )
  ) {
    return 'Mobile'
  }

  return 'Desktop'
}

function isHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const notFoundUrl = new URL('/not-found', request.url)

  if (!slug) {
    return NextResponse.redirect(notFoundUrl, { status: 302 })
  }

  const supabase = await createClient()

  const { data: link, error } = await supabase
    .from('links')
    .select('id, original_url, click_count, is_active')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error || !link || !isHttpUrl(link.original_url)) {
    return NextResponse.redirect(notFoundUrl, { status: 302 })
  }

  const referrer = request.headers.get('referer')?.trim() || null
  const userAgent = request.headers.get('user-agent')?.trim() || ''
  const deviceType = parseDeviceType(userAgent)

  await Promise.allSettled([
    supabase
      .from('links')
      .update({ click_count: (link.click_count ?? 0) + 1 })
      .eq('id', link.id),
    supabase.from('link_clicks').insert({
      link_id: link.id,
      referrer,
      user_agent: userAgent || null,
      device_type: deviceType,
    }),
  ])

  return NextResponse.redirect(link.original_url, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  })
}
