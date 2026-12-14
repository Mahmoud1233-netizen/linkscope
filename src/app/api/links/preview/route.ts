import { NextResponse } from 'next/server'
import { getZodErrorMessage, requireAuthenticatedUser } from '@/lib/api-helpers'
import { analyzeUrl, SsrfBlockedError } from '@/lib/link-intelligence'
import { urlPreviewSchema } from '@/lib/validators'

export async function POST(request: Request) {
  const { user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) return unauthorizedResponse

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const parsed = urlPreviewSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: getZodErrorMessage(parsed.error) },
      { status: 400 }
    )
  }

  try {
    const preview = await analyzeUrl(parsed.data.url)
    return NextResponse.json({ preview })
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Unable to analyze the requested URL' },
      { status: 500 }
    )
  }
}
