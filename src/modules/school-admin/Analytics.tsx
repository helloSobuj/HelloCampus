import { useId, useState } from 'react'
import { Link } from 'react-router'
import { CalendarCheck } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import { attendance, feeTotals } from '../../core/school-dashboard'
import type { AttendancePeriod, SchoolDashboard } from '../../core/school-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { ChartData, ChartPlot, ChartTitle, chartAxis, chartMargin, tooltipStyle, useChartTooltipTrigger } from './ChartParts'
import { useSchoolAdminHref } from './navigation'

export function AttendanceAnalytics({ data }: { data: SchoolDashboard }) {
  const [period, setPeriod] = useState<AttendancePeriod>('current')
  const gradient = useId()
  const trigger = useChartTooltipTrigger()
  const { t, date, number, decimal } = useCopy()
  const title = t('attendanceTrend')
  const points = data.history[period].flatMap((day) => {
    const value = attendance(day)
    return value === null ? [] : [{ label: date(day.date, { month: 'short', day: 'numeric' }), value }]
  })
  const average = points.reduce((sum, point) => sum + point.value, 0) / points.length
  const min = Math.min(85, Math.floor(Math.min(...points.map(({ value }) => value)) / 5) * 5)
  const color = 'var(--analytics-blue)'
  return <Card className="dashboard-chart school-rechart">
    <div className="school-chart-heading">
      <ChartTitle title={title} icon={CalendarCheck} />
      <Select label={t('attendancePeriod')} value={period} onChange={(event) => setPeriod(event.target.value === 'previous' ? 'previous' : 'current')}>
        <option value="current">{t('last7SchoolDays')}</option>
        <option value="previous">{t('previous7SchoolDays')}</option>
      </Select>
    </div>
    {points.length ? <>
      <ChartPlot>
        <AreaChart key={period} data={points} margin={chartMargin} accessibilityLayer aria-label={title}>
          <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis {...chartAxis} dataKey="label" minTickGap={14} padding={{ left: 8, right: 8 }} />
          <YAxis {...chartAxis} width={43} domain={[min, 100]} tickFormatter={(value: number) => number(value) + '%'} />
          <Tooltip trigger={trigger} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--ink)' }}
            formatter={(value) => decimal(Number(value)) + '%'} cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '4 4' }} />
          <ReferenceLine y={average} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
          <Area dataKey="value" name={t('attendance')} type="monotone" stroke={color} strokeWidth={2.5}
            fill={'url(#' + gradient + ')'} baseValue={min} activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }} />
        </AreaChart>
      </ChartPlot>
      <div className="school-chart-footer">
        <span className="school-average-key">{t('periodAverage')}</span>
        <ChartData title={title} summary={t('periodAverage') + ' · ' + decimal(average) + '%'} rows={points.map(({ label, value }) => label + ' · ' + decimal(value) + '%')} />
      </div>
    </> : <p className="hc-caption">{t('noAttendanceRecordsForThisPeriod')}</p>}
  </Card>
}

export function FeeAnalytics({ data }: { data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const [selection, setSelection] = useState<'collected' | 'outstanding'>('collected')
  const { t, money, decimal } = useCopy()
  const fees = feeTotals(data.fees)
  const collected = fees.percent ?? 0
  const percent = selection === 'collected' ? collected : 100 - collected
  return <Card className="dashboard-fees">
    <CardHeader title={t('feeCollection')} subtitle={t('december2026')}
      action={<Link className="dashboard-card-link" to={href('fees')}>{t('details')}</Link>} />
    <div className="hc-donut-body">
      <div className="dashboard-fee-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="outstanding" cx="60" cy="60" r="48" pathLength="100" strokeDasharray={(100 - collected) + ' 100'} strokeDashoffset={-collected} onClick={() => setSelection('outstanding')} />
          <circle className="collected" cx="60" cy="60" r="48" pathLength="100" strokeDasharray={collected + ' 100'} onClick={() => setSelection('collected')} />
        </svg>
        <div className="dashboard-fee-value" aria-live="polite"><strong>{fees.percent === null ? '?' : decimal(percent) + '%'}</strong><span>{t(selection)}</span></div>
      </div>
      <div className="dashboard-fee-legend">{(['collected', 'outstanding'] as const).map((item) =>
        <button key={item} type="button" aria-pressed={selection === item} onClick={() => setSelection(item)}><span>{t(item)}</span><strong>{money(fees[item])}</strong></button>)}</div>
    </div>
    <div className="hc-total"><span>{t('totalBilled')}</span><strong>{money(fees.total)}</strong></div>
  </Card>
}
