# Testing Report

## Automated Test Suite

LinkScope uses **Vitest** for unit and security testing. All tests are located in `src/__tests__/` and can be run with:

```bash
npm test
# or
npx vitest run
```

### Test Summary

| Category | Tests | Status |
|----------|-------|--------|
| SSRF IP/DNS Blocking | 3 | ✅ Passing |
| Metadata Extraction | 1 | ✅ Passing |
| Slug Generation | 1 | ✅ Passing |
| Zod Validation | 4 | ✅ Passing |
| **Total** | **9** | **✅ All Passing** |

### Test Files

#### `src/__tests__/link-intelligence.test.ts`

Contains 9 passing tests covering:

1. **SSRF Protection (assertSafePublicUrl)**
   - Blocks localhost, loopback, and private IPv4/IPv6 addresses
   - Blocks non-http protocols (file://, ftp://, javascript:, data:)
   - Blocks hostnames whose DNS resolves to a private IP (rebinding protection)

2. **URL Parsing, Metadata Extraction, and Slug Uniqueness**
   - Accepts valid public http/https URLs
   - Extracts Open Graph metadata and resolves relative og:image URLs
   - Generates unique 6-character URL-safe slugs with nanoid (500 samples, zero collisions)

3. **Zod Validation Schemas**
   - Validates valid link creation payloads
   - Rejects invalid URLs and malformed custom slugs
   - Normalizes comma-separated tags and validates report reasons

#### Test: SSRF IP/DNS Blocking

```typescript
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
```

#### Test: Metadata Extraction

```typescript
it('extracts Open Graph metadata and resolves relative og:image URLs', async () => {
  const html = `...`
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(html, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' }
    })
  )

  const result = await analyzeUrl('https://example.com/blog/post')
  expect(result.http_status).toBe(200)
  expect(result.is_healthy).toBe(true)
  expect(result.title).toBe('LinkScope Release')
  expect(result.description).toBe('Smart link intelligence')
  expect(result.preview_image).toBe('https://example.com/assets/og-banner.png')
})
```

#### Test: Slug Generation

```typescript
it('generates unique 6-character URL-safe slugs with nanoid', () => {
  const slugs = new Set<string>()
  const sampleSize = 500

  for (let i = 0; i < sampleSize; i++) {
    const slug = nanoid(6)
    expect(slug).toMatch(/^[A-Za-z0-9_-]{6}$/)
    slugs.add(slug)
  }

  expect(slugs.size).toBe(sampleSize) // Zero collisions
})
```

#### Test: Zod Validation

```typescript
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

  expect(
    urlPreviewSchema.safeParse({ url: 'file:///etc/passwd' }).success
  ).toBe(false)
})
```

## End-to-End QA Checklist

### Pre-Deployment Checklist

| # | Test Category | Description | Status |
|---|--------------|-------------|--------|
| 1 | **Build** | `npm run build` completes with zero errors | ☐ |
| 2 | **Type Check** | `npm run typecheck` passes | ☐ |
| 3 | **Unit Tests** | `npm test` - all 9 tests passing | ☐ |
| 4 | **SSRF Protection** | All blocked URLs (localhost, private IPs, non-http protocols) rejected | ☐ |
| 5 | **Metadata Extraction** | OG tags correctly extracted for valid URLs | ☐ |
| 6 | **Slug Uniqueness** | Nanoid generates unique 6-char slugs (tested with 500 samples) | ☐ |
| 7 | **Zod Validation** | Creation/update schemas validate/reject correctly | ☐ |
| 8 | **Health Check** | `/api/links/[id]/check` returns correct HTTP status | ☐ |
| 9 | **Redirect** | `/s/[slug]` returns 302 to correct original URL | ☐ |
| 10 | **RLS Policies** | Users can only access their own data | ☐ |
| 11 | **Authentication** | Login/Register flow works with Supabase Auth | ☐ |
| 12 | **QR Code Generation** | QR codes render correctly for short links | ☐ |
| 13 | **Responsive Design** | UI works on mobile, tablet, and desktop | ☐ |
| 14 | **Error Pages** | 404 and 405 errors handled gracefully | ☐ |
| 15 | **Environment Variables** | All required vars configured per `.env.example` | ☐ |

### Test Commands

```bash
# Run all Vitest tests
npm test

# Run with coverage
npm test -- --coverage

# TypeScript type check
npm run typecheck

# Build production bundle
npm run build
```

### Continuous Integration

- All PRs must pass `npm test` and `npm run build` before merge
- Test coverage must remain above 80%
- SSRF tests must always pass (security critical)