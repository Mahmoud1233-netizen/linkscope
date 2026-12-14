import type {
  ClickTimeBucket,
  DeviceBreakdownItem,
  LinkClickRecord,
  LinkRecord,
  TimeframeOption,
} from '@/lib/types'

export function getClickTimestamp(click: LinkClickRecord): Date | null {
  const raw = click.clicked_at ?? click.created_at
  if (!raw) return null
  const parsed = new Date(raw)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function getIsoDayKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function getIsoWeekStart(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = d.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setUTCDate(d.getUTCDate() + diff)
  return d
}

function getMonthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

export function buildClickTimeline(
  clicks: LinkClickRecord[],
  timeframe: TimeframeOption
): ClickTimeBucket[] {
  const now = new Date()

  if (timeframe === 'daily') {
    const counts = new Map<string, number>()
    const buckets: { key: string; label: string }[] = []

    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i))
      const key = getIsoDayKey(d)
      counts.set(key, 0)
      buckets.push({
        key,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      })
    }

    for (const click of clicks) {
      const ts = getClickTimestamp(click)
      if (!ts) continue
      const key = getIsoDayKey(ts)
      if (counts.has(key)) {
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }

    return buckets.map((b) => ({ label: b.label, clicks: counts.get(b.key) ?? 0 }))
  }

  if (timeframe === 'weekly') {
    const counts = new Map<string, number>()
    const buckets: { key: string; label: string }[] = []
    const currentWeekStart = getIsoWeekStart(now)

    for (let i = 7; i >= 0; i--) {
      const d = new Date(currentWeekStart)
      d.setUTCDate(d.getUTCDate() - i * 7)
      const key = getIsoDayKey(d)
      counts.set(key, 0)
      buckets.push({
        key,
        label: `Wk ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })}`,
      })
    }

    for (const click of clicks) {
      const ts = getClickTimestamp(click)
      if (!ts) continue
      const key = getIsoDayKey(getIsoWeekStart(ts))
      if (counts.has(key)) {
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }

    return buckets.map((b) => ({ label: b.label, clicks: counts.get(b.key) ?? 0 }))
  }

  const counts = new Map<string, number>()
  const buckets: { key: string; label: string }[] = []

  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
    const key = getMonthKey(d)
    counts.set(key, 0)
    buckets.push({
      key,
      label: d.toLocaleDateString(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' }),
    })
  }

  for (const click of clicks) {
    const ts = getClickTimestamp(click)
    if (!ts) continue
    const key = getMonthKey(ts)
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }

  return buckets.map((b) => ({ label: b.label, clicks: counts.get(b.key) ?? 0 }))
}

export function buildDeviceBreakdown(clicks: LinkClickRecord[]): DeviceBreakdownItem[] {
  const counts: Record<'Desktop' | 'Mobile' | 'Tablet', number> = {
    Desktop: 0,
    Mobile: 0,
    Tablet: 0,
  }

  for (const click of clicks) {
    const raw = (click.device_type ?? 'Desktop').toLowerCase()
    if (raw === 'mobile') counts.Mobile += 1
    else if (raw === 'tablet') counts.Tablet += 1
    else counts.Desktop += 1
  }

  return [
    { name: 'Desktop', value: counts.Desktop },
    { name: 'Mobile', value: counts.Mobile },
    { name: 'Tablet', value: counts.Tablet },
  ]
}

export function computeLinkSummaryStats(links: LinkRecord[]) {
  const totalLinks = links.length
  const totalClicks = links.reduce((sum, link) => sum + (link.click_count ?? 0), 0)
  const healthyCount = links.filter((link) => link.is_healthy === true).length
  const brokenCount = links.filter((link) => link.is_healthy === false).length
  const healthyPercentage =
    totalLinks > 0 ? Math.round((healthyCount / totalLinks) * 100) : 100

  return {
    totalLinks,
    totalClicks,
    healthyCount,
    brokenCount,
    healthyPercentage,
  }
}
