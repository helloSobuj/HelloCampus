import { useSyncExternalStore } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ResponsiveContainer } from 'recharts'
import { useCopy } from '../../shared/i18n/i18n'

export const chartAxis = { tickLine: false, axisLine: false, fontSize: 12, stroke: 'var(--muted-foreground)', tickMargin: 8 } as const
export const chartMargin = { top: 8, right: 12, bottom: 4, left: 0 }
export const tooltipStyle: CSSProperties = {
  background: 'var(--surface)',
  color: 'var(--ink)',
  borderRadius: 14,
  border: '1px solid var(--border)',
  boxShadow: '0 4px 20px -2px rgba(0,0,0,0.08)',
  fontSize: 12,
}

const touchQuery = '(hover: none)'

function subscribeToHover(change: () => void) {
  const media = window.matchMedia(touchQuery)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}

export function useChartTooltipTrigger() {
  const touch = useSyncExternalStore(subscribeToHover, () => window.matchMedia(touchQuery).matches, () => false)
  return touch ? 'click' : 'hover'
}

export function ChartTitle({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return <h2 className="school-chart-title"><span><Icon size={15} aria-hidden="true" /></span>{title}</h2>
}

export function ChartPlot({ children, short = false }: { children: ReactNode; short?: boolean }) {
  return <div className={short ? 'relative mt-3 h-44 min-w-0' : 'relative mt-3 h-52 min-w-0 sm:h-56'}>
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>{children}</ResponsiveContainer>
  </div>
}

export function ChartData({ title, rows, summary }: { title: string; rows: string[]; summary?: string }) {
  const { t } = useCopy()
  return <details className="hc-chart-details school-chart-data">
    <summary>{t('chartData')}</summary>
    {summary && <p className="hc-caption">{summary}</p>}
    <ul aria-label={title}>{rows.map((row) => <li key={row}>{row}</li>)}</ul>
  </details>
}
