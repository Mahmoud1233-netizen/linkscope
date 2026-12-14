'use client'

import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, Monitor, Smartphone, Tablet } from 'lucide-react'
import { buildClickTimeline, buildDeviceBreakdown } from '@/lib/analytics'
import type { LinkClickRecord, TimeframeOption } from '@/lib/types'

const TIMEFRAME_LABELS: { value: TimeframeOption; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

const DEVICE_COLORS: Record<'Desktop' | 'Mobile' | 'Tablet', string> = {
  Desktop: '#6366f1',
  Mobile: '#06b6d4',
  Tablet: '#10b981',
}

interface ClicksTimelineChartProps {
  clicks: LinkClickRecord[]
  title?: string
}

export function ClicksTimelineChart({
  clicks,
  title = 'Clicks Over Time',
}: ClicksTimelineChartProps) {
  const [timeframe, setTimeframe] = useState<TimeframeOption>('daily')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const data = buildClickTimeline(clicks, timeframe)
  const totalInRange = data.reduce((sum, item) => sum + item.clicks, 0)

  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {timeframe === 'daily'
              ? 'Last 14 days'
              : timeframe === 'weekly'
                ? 'Last 8 weeks'
                : 'Last 6 months'}{' '}
            &middot; {totalInRange} {totalInRange === 1 ? 'click' : 'clicks'}
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950"
          role="group"
          aria-label="Chart timeframe"
        >
          {TIMEFRAME_LABELS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setTimeframe(option.value)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                timeframe === option.value
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-64 w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
        ) : clicks.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 text-center dark:border-zinc-800">
            <BarChart3 className="h-6 w-6 text-zinc-400" />
            <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No click events recorded yet
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Share your short links to see click trends over time.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="linkscopeClicksFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(113,113,122,0.18)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#71717a' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#71717a' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(113,113,122,0.25)',
                  backgroundColor: 'rgba(24,24,27,0.92)',
                  color: '#fafafa',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="clicks"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#linkscopeClicksFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

interface DeviceBreakdownChartProps {
  clicks: LinkClickRecord[]
}

export function DeviceBreakdownChart({ clicks }: DeviceBreakdownChartProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const breakdown = buildDeviceBreakdown(clicks)
  const total = breakdown.reduce((sum, item) => sum + item.value, 0)
  const nonZero = breakdown.filter((item) => item.value > 0)

  const iconForDevice = (name: 'Desktop' | 'Mobile' | 'Tablet') => {
    if (name === 'Mobile') return Smartphone
    if (name === 'Tablet') return Tablet
    return Monitor
  }

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/90">
      <div>
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Device Breakdown
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Distribution across Desktop, Mobile, and Tablet
        </p>
      </div>

      {!mounted ? (
        <div className="my-6 h-44 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
      ) : total === 0 ? (
        <div className="my-5 flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 text-center dark:border-zinc-800">
          <Monitor className="h-6 w-6 text-zinc-400" />
          <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No device data yet
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Device types appear once links receive traffic.
          </p>
        </div>
      ) : (
        <div className="my-3 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="value"
                nameKey="name"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={3}
                stroke="none"
              >
                {nonZero.map((entry) => (
                  <Cell key={entry.name} fill={DEVICE_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(113,113,122,0.25)',
                  backgroundColor: 'rgba(24,24,27,0.92)',
                  color: '#fafafa',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
        {breakdown.map((item) => {
          const Icon = iconForDevice(item.name)
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0
          return (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: DEVICE_COLORS[item.name] }}
                />
                <Icon className="h-3.5 w-3.5 text-zinc-400" />
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {item.name}
                </span>
              </div>
              <span className="font-mono text-zinc-600 dark:text-zinc-400">
                {item.value} ({pct}%)
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
