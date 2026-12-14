export interface CollectionSummary {
  id: string
  name: string
  color: string
}

export interface CollectionRecord {
  id: string
  user_id: string
  name: string
  description: string | null
  color: string
  created_at: string
  link_count?: number
}

export interface LinkRecord {
  id: string
  user_id: string
  collection_id: string | null
  slug: string
  original_url: string
  title: string | null
  description: string | null
  preview_image: string | null
  tags: string[] | null
  notes: string | null
  is_active: boolean
  click_count: number
  http_status: number | null
  is_healthy: boolean | null
  last_checked_at: string | null
  created_at: string
  collection?: CollectionSummary | null
}

export interface LinkPreviewResult {
  http_status: number | null
  is_healthy: boolean
  title: string | null
  description: string | null
  preview_image: string | null
  final_url: string
}

export type TimeframeOption = 'daily' | 'weekly' | 'monthly'

export interface LinkClickRecord {
  id: string
  link_id: string
  referrer: string | null
  user_agent: string | null
  device_type: string | null
  clicked_at?: string | null
  created_at?: string | null
}

export interface ClickTimeBucket {
  label: string
  clicks: number
}

export interface DeviceBreakdownItem {
  name: 'Desktop' | 'Mobile' | 'Tablet'
  value: number
}

export type ReportStatus = 'pending' | 'resolved' | 'dismissed'

export interface ReportRecord {
  id: string
  link_id: string
  reported_by: string
  reason: string
  status: ReportStatus
  created_at: string
  link?: {
    id: string
    slug: string
    title: string | null
    original_url: string
    is_active: boolean
  } | null
  reporter?: {
    id: string
    full_name: string | null
    email: string | null
  } | null
}

export interface AdminUserRecord {
  id: string
  full_name: string | null
  email: string | null
  role: 'user' | 'admin' | string
  status?: string | null
  created_at?: string | null
  link_count: number
}
