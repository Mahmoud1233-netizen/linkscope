import { NextResponse } from 'next/server'
import type { ZodError } from 'zod'
import { createClient } from '@/lib/supabase/server'

export async function requireAuthenticatedUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      supabase,
      user: null,
      unauthorizedResponse: NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      ),
    }
  }

  return {
    supabase,
    user,
    unauthorizedResponse: null,
  }
}

export async function requireAdminUser() {
  const { supabase, user, unauthorizedResponse } = await requireAuthenticatedUser()
  if (!user) {
    return {
      supabase,
      user: null,
      forbiddenResponse: unauthorizedResponse!,
    }
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (error || profile?.role !== 'admin') {
    return {
      supabase,
      user: null,
      forbiddenResponse: NextResponse.json(
        { error: 'Forbidden. Admin privileges are required.' },
        { status: 403 }
      ),
    }
  }

  return {
    supabase,
    user,
    forbiddenResponse: null,
  }
}

export function getZodErrorMessage(error: ZodError): string {
  return error.issues[0]?.message ?? 'Invalid request payload'
}
