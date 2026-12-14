import dns from 'node:dns/promises'
import net from 'node:net'
import * as cheerio from 'cheerio'
import type { LinkPreviewResult } from '@/lib/types'

const FETCH_TIMEOUT_MS = 5000
const MAX_HTML_BYTES = 2 * 1024 * 1024
const MAX_REDIRECTS = 5
const USER_AGENT = 'LinkScopeBot/1.0 (+https://linkscope.app)'

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  '0.0.0.0',
  '::',
  '::1',
])

export class SsrfBlockedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SsrfBlockedError'
  }
}

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true
  }

  const [a, b] = parts

  // 0.0.0.0/8 (unspecified / current network)
  if (a === 0) return true
  // 10.0.0.0/8 (private)
  if (a === 10) return true
  // 127.0.0.0/8 (loopback)
  if (a === 127) return true
  // 169.254.0.0/16 (link-local & cloud metadata)
  if (a === 169 && b === 254) return true
  // 172.16.0.0/12 (private)
  if (a === 172 && b >= 16 && b <= 31) return true
  // 192.168.0.0/16 (private)
  if (a === 192 && b === 168) return true
  // 100.64.0.0/10 (carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true

  return false
}

function isBlockedIp(rawIp: string): boolean {
  const ip = rawIp.replace(/^\[|\]$/g, '').toLowerCase()
  const ipVersion = net.isIP(ip)

  if (ipVersion === 4) {
    return isBlockedIpv4(ip)
  }

  if (ipVersion === 6) {
    if (ip === '::' || ip === '::1') return true
    // Link-local fe80::/10
    if (/^fe[89ab][0-9a-f]:/.test(ip) || ip.startsWith('fe80')) return true
    // Unique local fc00::/7 (fc00..fdff)
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true
    // IPv4-mapped IPv6 ::ffff:a.b.c.d or ::ffff:xxxx:xxxx
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice('::ffff:'.length)
      if (net.isIP(mapped) === 4) {
        return isBlockedIpv4(mapped)
      }
      const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/)
      if (hexMatch) {
        const hi = parseInt(hexMatch[1], 16)
        const lo = parseInt(hexMatch[2], 16)
        const ipv4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`
        return isBlockedIpv4(ipv4)
      }
      return true
    }
    return false
  }

  return false
}

export async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new SsrfBlockedError('Invalid URL format.')
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new SsrfBlockedError('Only http:// and https:// URLs are allowed.')
  }

  if (parsed.username || parsed.password) {
    throw new SsrfBlockedError('URLs with embedded credentials are not permitted.')
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase()
  if (!hostname) {
    throw new SsrfBlockedError('URL must include a valid hostname.')
  }

  if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost')) {
    throw new SsrfBlockedError('Access to localhost or internal addresses is blocked.')
  }

  if (net.isIP(hostname) !== 0 && isBlockedIp(hostname)) {
    throw new SsrfBlockedError('Access to private or loopback IP ranges is blocked.')
  }

  try {
    const records = await dns.lookup(hostname, { all: true, verbatim: true })
    if (records.some((record) => isBlockedIp(record.address))) {
      throw new SsrfBlockedError(
        'Target hostname resolves to a blocked private or loopback IP address.'
      )
    }
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      throw error
    }
    // Let downstream fetch handle unreachable / NXDOMAIN hosts as unhealthy links.
  }

  return parsed
}

async function fetchWithTimeoutAndSsrfGuard(
  initialUrl: string,
  method: 'GET' | 'HEAD'
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = (await assertSafePublicUrl(initialUrl)).toString()

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    try {
      const response = await fetch(currentUrl, {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': USER_AGENT,
          Accept:
            method === 'GET'
              ? 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              : '*/*',
        },
      })

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location')
        if (!location) {
          return { response, finalUrl: currentUrl }
        }
        if (hop === MAX_REDIRECTS) {
          return { response, finalUrl: currentUrl }
        }
        const nextUrl = new URL(location, currentUrl).toString()
        currentUrl = (await assertSafePublicUrl(nextUrl)).toString()
        continue
      }

      return { response, finalUrl: currentUrl }
    } finally {
      clearTimeout(timer)
    }
  }

  throw new Error('Too many redirects')
}

async function readLimitedText(response: Response): Promise<string> {
  if (!response.body) {
    return ''
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let received = 0
  let html = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value) {
        received += value.byteLength
        if (received > MAX_HTML_BYTES) {
          html += decoder.decode(value.subarray(0, MAX_HTML_BYTES - (received - value.byteLength)), {
            stream: false,
          })
          await reader.cancel()
          break
        }
        html += decoder.decode(value, { stream: true })
      }
    }
    html += decoder.decode()
  } catch {
    // Return partial HTML if stream closes early
  }

  return html
}

function resolveAbsoluteHttpUrl(candidate: string | undefined, baseUrl: string): string | null {
  const trimmed = candidate?.trim()
  if (!trimmed) return null

  try {
    const resolved = new URL(trimmed, baseUrl)
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null
    }
    return resolved.toString()
  } catch {
    return null
  }
}

export async function analyzeUrl(url: string): Promise<LinkPreviewResult> {
  const safeInitial = await assertSafePublicUrl(url)

  try {
    const { response, finalUrl } = await fetchWithTimeoutAndSsrfGuard(
      safeInitial.toString(),
      'GET'
    )

    const httpStatus = response.status
    const isHealthy = httpStatus >= 200 && httpStatus < 400
    const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''

    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      return {
        http_status: httpStatus,
        is_healthy: isHealthy,
        title: null,
        description: null,
        preview_image: null,
        final_url: finalUrl,
      }
    }

    const html = await readLimitedText(response)
    const $ = cheerio.load(html)

    const rawTitle =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').first().text()

    const rawDescription =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="twitter:description"]').attr('content') ||
      $('meta[name="description"]').attr('content')

    const rawImage =
      $('meta[property="og:image"]').attr('content') ||
      $('meta[property="og:image:secure_url"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content')

    return {
      http_status: httpStatus,
      is_healthy: isHealthy,
      title: rawTitle?.trim() ? rawTitle.trim().slice(0, 300) : null,
      description: rawDescription?.trim() ? rawDescription.trim().slice(0, 1000) : null,
      preview_image: resolveAbsoluteHttpUrl(rawImage, finalUrl),
      final_url: finalUrl,
    }
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      throw error
    }

    return {
      http_status: null,
      is_healthy: false,
      title: null,
      description: null,
      preview_image: null,
      final_url: safeInitial.toString(),
    }
  }
}

export async function checkUrlHealth(
  url: string
): Promise<{ http_status: number | null; is_healthy: boolean }> {
  const safeInitial = await assertSafePublicUrl(url)

  try {
    let { response } = await fetchWithTimeoutAndSsrfGuard(safeInitial.toString(), 'HEAD')

    // Some origins disallow HEAD (405 Method Not Allowed or 501 Not Implemented); fallback to GET.
    if (response.status === 405 || response.status === 501) {
      await response.body?.cancel().catch(() => undefined)
      const fallback = await fetchWithTimeoutAndSsrfGuard(safeInitial.toString(), 'GET')
      response = fallback.response
    }

    await response.body?.cancel().catch(() => undefined)
    return {
      http_status: response.status,
      is_healthy: response.status >= 200 && response.status < 400,
    }
  } catch (error) {
    if (error instanceof SsrfBlockedError) {
      throw error
    }

    return {
      http_status: null,
      is_healthy: false,
    }
  }
}
