'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'

interface ThemeToggleProps {
  className?: string
  showLabel?: boolean
}

export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={mounted ? `Switch to ${isDark ? 'light' : 'dark'} mode` : 'Toggle theme'}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white/80 px-2.5 py-2 text-sm font-medium text-zinc-700 shadow-xs backdrop-blur-sm transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 ${className}`}
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200" />
        ) : (
          <Moon className="h-4 w-4 text-zinc-600 transition-transform duration-200" />
        )
      ) : (
        <span className="h-4 w-4" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="text-xs font-medium">
          {mounted ? (isDark ? 'Light' : 'Dark') : 'Theme'}
        </span>
      )}
    </button>
  )
}
