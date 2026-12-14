'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Mail, Save, Shield, User } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { updateProfileSchema } from '@/lib/validators'

export default function ProfilePage() {
  const router = useRouter()
  const [userId, setUserId] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [initialEmail, setInitialEmail] = useState('')
  const [role, setRole] = useState('user')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError || !user) {
          toast.error('Unable to load your profile session.')
          return
        }

        setUserId(user.id)

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email, role')
          .eq('id', user.id)
          .maybeSingle()

        const metadataName =
          typeof user.user_metadata?.full_name === 'string'
            ? user.user_metadata.full_name
            : ''

        const resolvedEmail = profile?.email ?? user.email ?? ''
        setFullName(profile?.full_name ?? metadataName)
        setEmail(resolvedEmail)
        setInitialEmail(user.email ?? resolvedEmail)
        setRole(profile?.role ?? 'user')
      } catch {
        toast.error('Failed to fetch profile details.')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsed = updateProfileSchema.safeParse({
      full_name: fullName,
      email,
    })

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Invalid profile input.')
      return
    }

    const nextFullName = parsed.data.full_name
    const nextEmail = parsed.data.email ?? initialEmail

    setIsSaving(true)
    try {
      const supabase = createClient()

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: userId,
            full_name: nextFullName,
            email: nextEmail,
          },
          { onConflict: 'id' }
        )

      if (profileError) {
        toast.error(profileError.message)
        return
      }

      const emailChanged =
        Boolean(nextEmail) && nextEmail.toLowerCase() !== initialEmail.toLowerCase()

      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: nextFullName },
        ...(emailChanged ? { email: nextEmail } : {}),
      })

      if (authError) {
        toast.warning(
          `Profile saved, but auth update reported: ${authError.message}`
        )
      } else if (emailChanged) {
        toast.success(
          'Profile updated! Check your new inbox if email confirmation is enabled.'
        )
        setInitialEmail(nextEmail)
      } else {
        toast.success('Profile updated successfully!')
      }

      router.refresh()
    } catch {
      toast.error('Unable to update profile right now.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Manage your display name and email address stored in your LinkScope profile.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90 sm:p-8">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-10 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-10 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-10 w-36 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Account Role
                </p>
                <p className="mt-0.5 text-sm font-semibold capitalize text-zinc-950 dark:text-zinc-50">
                  {role}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400">
                <Shield className="h-3.5 w-3.5" />
                {role === 'admin' ? 'Administrator' : 'Member'}
              </span>
            </div>

            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="profile-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2.5 pr-3.5 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2.5 pr-3.5 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                Updating your email may require verification via a confirmation link.
              </p>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
