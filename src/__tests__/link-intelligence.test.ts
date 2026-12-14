import dns from 'node:dns/promises'
import { nanoid } from 'nanoid'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  analyzeUrl,
  assertSafePublicUrl,
  SsrfBlockedError,
} from '@/lib/link-intelligence'
import {
  createLinkSchema,
  createReportSchema,
  parseTagsInput,
  urlPreviewSchema,
} from '@/lib/validators'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SSRF protection (assertSafePublicUrl)', () => {
  it('blocks localhost, loopback, and private IPv4/IPv6 addresses', async () => {
    const blockedUrls = [
      'http://localhost:3000/admin',
      'https://sub.localhost/secret',
      'http://127.0.0.1/internal',
      'http://0.0.0.0:8080',
      'http://192.168.1.1/router',
      'http://10.0.0.5/metadata',
      'http://172.16.0.1/private',
      'http://172.31.255.254/private',
      'http://169.254.169.254/latest/meta-data/',
      'http://[::1]:3000/',
    ]

    for (const url of blockedUrls) {
      await expect(assertSafePublicUrl(url)).rejects.toThrow(SsrfBlockedError)
    }
  })

  it('blocks non-http protocols such as file://, ftp://, and javascript:', async () => {
    const disallowedProtocols = [
      'file:///etc/passwd',
      'ftp://example.com/archive.zip',
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
    ]

    for (const url of disallowedProtocols) {
      await expect(assertSafePublicUrl(url)).rejects.toThrow(SsrfBlockedError)
    }
  })

  it('blocks hostnames whose DNS resolves to a private IP', async () => {
    vi.spyOn(dns, 'lookup').mockResolvedValue([
      { address: '127.0.0.1', family: 4 },
    ] as never)

    await expect(assertSafePublicUrl('https://rebind.example.com')).rejects.toThrow(
      SsrfBlockedError
    )
  })
})

describe('Valid URL parsing, metadata extraction, and slug uniqueness', () => {
  it('accepts valid public http/https URLs', async () => {
    vi.spyOn(dns, 'lookup').mockResolvedValue([
      { address: '93.184.216.34', family: 4 },
    ] as never)

    const parsedHttps = await assertSafePublicUrl('https://example.com/docs?tab=api')
    expect(parsedHttps.hostname).toBe('example.com')
    expect(parsedHttps.protocol).toBe('https:')

    const parsedHttp = await assertSafePublicUrl('http://example.org/hello')
    expect(parsedHttp.hostname).toBe('example.org')
    expect(parsedHttp.protocol).toBe('http:')
  })

  it('extracts Open Graph metadata and resolves relative og:image URLs', async () => {
    vi.spyOn(dns, 'lookup').mockResolvedValue([
      { address: '93.184.216.34', family: 4 },
    ] as never)

    const html = `
      <!doctype html>
      <html>
        <head>
          <title>Fallback Title</title>
          <meta property="og:title" content="LinkScope Release" />
          <meta property="og:description" content="Smart link intelligence" />
          <meta property="og:image" content="/assets/og-banner.png" />
        </head>
        <body></body>
      </html>
    `

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(html, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    )

    const result = await analyzeUrl('https://example.com/blog/post')
    expect(result.http_status).toBe(200)
    expect(result.is_healthy).toBe(true)
    expect(result.title).toBe('LinkScope Release')
    expect(result.description).toBe('Smart link intelligence')
    expect(result.preview_image).toBe('https://example.com/assets/og-banner.png')
  })

  it('generates unique 6-character URL-safe slugs with nanoid', () => {
    const slugs = new Set<string>()
    const sampleSize = 500

    for (let i = 0; i < sampleSize; i++) {
      const slug = nanoid(6)
      expect(slug).toMatch(/^[A-Za-z0-9_-]{6}$/)
      slugs.add(slug)
    }

    expect(slugs.size).toBe(sampleSize)
  })
})

describe('Zod validation schemas for link creation & reporting', () => {
  it('validates valid link creation payloads', () => {
    const result = createLinkSchema.safeParse({
      original_url: 'https://linkscope.dev/docs',
      slug: 'docs-26',
      tags: ['docs', 'launch'],
      notes: 'Primary documentation link',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.slug).toBe('docs-26')
      expect(result.data.tags).toEqual(['docs', 'launch'])
    }
  })

  it('rejects invalid URLs and malformed custom slugs', () => {
    expect(
      createLinkSchema.safeParse({ original_url: 'not-a-url' }).success
    ).toBe(false)

    expect(
      createLinkSchema.safeParse({
        original_url: 'ftp://example.com/file',
      }).success
    ).toBe(false)

    expect(
      createLinkSchema.safeParse({
        original_url: 'https://example.com',
        slug: 'a',
      }).success
    ).toBe(false)

    expect(
      createLinkSchema.safeParse({
        original_url: 'https://example.com',
        slug: 'bad slug!',
      }).success
    ).toBe(false)

    expect(urlPreviewSchema.safeParse({ url: 'file:///etc/passwd' }).success).toBe(
      false
    )
  })

  it('normalizes comma-separated tags and validates report reasons', () => {
    expect(parseTagsInput(' docs, Launch, docs, , analytics ')).toEqual([
      'docs',
      'Launch',
      'analytics',
    ])

    expect(
      createReportSchema.safeParse({
        link_id: '11111111-1111-4111-8111-111111111111',
        reason: 'ok',
      }).success
    ).toBe(false)

    expect(
      createReportSchema.safeParse({
        link_id: '11111111-1111-4111-8111-111111111111',
        reason: 'Broken destination returns 404',
      }).success
    ).toBe(true)
  })
})
