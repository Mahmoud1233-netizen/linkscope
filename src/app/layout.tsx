import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'LinkScope — Smart Link Intelligence Platform',
    template: '%s | LinkScope',
  },
  description:
    'Shorten URLs, extract rich Open Graph metadata, monitor link health in real time, and track privacy-friendly click analytics.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 text-zinc-950 antialiased selection:bg-indigo-500/20 selection:text-indigo-700 dark:bg-zinc-950 dark:text-zinc-50 dark:selection:bg-indigo-400/25 dark:selection:text-indigo-200">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
