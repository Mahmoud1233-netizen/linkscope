'use client'

import { useRef } from 'react'
import { Download, ExternalLink, QrCode, X } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { toast } from 'sonner'

interface QrCodeModalProps {
  slug: string
  title: string | null
  shortUrl: string
  onClose: () => void
}

export function QrCodeModal({ slug, title, shortUrl, onClose }: QrCodeModalProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  function handleDownloadPng() {
    const canvas = containerRef.current?.querySelector('canvas')
    if (!canvas) {
      toast.error('QR code canvas is not ready yet.')
      return
    }

    const dataUrl = canvas.toDataURL('image/png')
    const anchor = document.createElement('a')
    anchor.href = dataUrl
    anchor.download = `linkscope-${slug}-qr.png`
    anchor.click()
    toast.success('QR code downloaded as PNG!')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <QrCode className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                QR Code
              </h2>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                /s/{slug}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR code modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center">
          <div
            ref={containerRef}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs"
          >
            <QRCodeCanvas
              value={shortUrl}
              size={200}
              level="H"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#09090b"
            />
          </div>

          {title && (
            <p className="mt-4 line-clamp-1 text-center text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {title}
            </p>
          )}
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex max-w-full items-center gap-1 truncate font-mono text-xs text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {shortUrl}
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
        </div>
      </div>
    </div>
  )
}
