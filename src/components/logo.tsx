import Link from 'next/link'
import { Link2 } from 'lucide-react'

interface LogoProps {
  href?: string
  showText?: boolean
  size?: 'sm' | 'md'
}

export function Logo({ href = '/', showText = true, size = 'md' }: LogoProps) {
  const iconBoxSize = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl'
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5'

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative flex ${iconBoxSize} items-center justify-center bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-sm ring-1 ring-inset ring-white/20`}
      >
        <Link2 className={iconSize} strokeWidth={2.25} />
      </span>
      {showText && (
        <span className="flex items-baseline gap-1.5">
          <span className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            LinkScope
          </span>
        </span>
      )}
    </span>
  )

  if (!href) {
    return content
  }

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  )
}
