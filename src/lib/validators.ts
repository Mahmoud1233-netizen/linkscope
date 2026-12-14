import { z } from 'zod'

const slugRegex = /^[a-zA-Z0-9_-]{3,32}$/

export const httpUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .max(2048, 'URL is too long')
  .refine(
    (value) => {
      try {
        const parsed = new URL(value)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Please enter a valid http:// or https:// URL' }
  )

export const urlPreviewSchema = z.object({
  url: httpUrlSchema,
})

export const createLinkSchema = z.object({
  original_url: httpUrlSchema,
  slug: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .refine((val) => !val || slugRegex.test(val), {
      message: 'Custom slug must be 3-32 characters (letters, numbers, - or _)',
    }),
  collection_id: z
    .string()
    .uuid('Invalid collection ID')
    .nullable()
    .optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(15).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  title: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  preview_image: z.string().trim().max(2048).nullable().optional(),
  http_status: z.number().int().min(100).max(599).nullable().optional(),
  is_healthy: z.boolean().nullable().optional(),
})

export const updateLinkSchema = z.object({
  original_url: httpUrlSchema.optional(),
  slug: z
    .string()
    .trim()
    .refine((val) => slugRegex.test(val), {
      message: 'Slug must be 3-32 characters (letters, numbers, - or _)',
    })
    .optional(),
  title: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  collection_id: z
    .string()
    .uuid('Invalid collection ID')
    .nullable()
    .optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(15).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  is_active: z.boolean().optional(),
})

export const createCollectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Collection name is required')
    .max(80, 'Collection name must be 80 characters or fewer'),
  description: z.string().trim().max(300).nullable().optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid hex value like #6366f1')
    .default('#6366f1'),
})

export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(120, 'Full name must be 120 characters or fewer'),
  email: z.string().trim().email('Please enter a valid email address').optional(),
})

export const createReportSchema = z.object({
  link_id: z.string().uuid('Invalid link ID'),
  reason: z
    .string()
    .trim()
    .min(3, 'Please describe the issue (at least 3 characters)')
    .max(500, 'Reason must be 500 characters or fewer'),
})

export const adminUpdateUserSchema = z.object({
  role: z.enum(['user', 'admin']).optional(),
  status: z.enum(['active', 'suspended']).optional(),
})

export const adminUpdateLinkSchema = z.object({
  is_active: z.boolean(),
})

export const adminUpdateReportSchema = z.object({
  status: z.enum(['pending', 'resolved', 'dismissed']),
})

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>()
  const tags: string[] = []

  for (const part of raw.split(',')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(trimmed.slice(0, 32))
    if (tags.length >= 15) break
  }

  return tags
}
