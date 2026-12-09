import { useState } from 'react'
import { Link } from 'react-router'
import { attendance, feeTotals } from '../../core/school-dashboard'
import type { AttendancePeriod, SchoolDashboard } from '../../core/school-dashboard'
import { TrendChart } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { useSchoolAdminHref } from './navigation'

export function AttendanceAnalytics({ data, inspectPlot = false }: { data: SchoolDashboard; inspectPlot?: boolean }) {
  const [period, setPeriod] = useState<AttendancePeriod>('current')
  const { t, date } = useCopy()
  const points = data.history[period].flatMap((day) => {
    const value = attendance(day)
    return value === null ? [] : [{ id: day.date, label: date(day.date, { month: 'short', day: 'numeric' }), value }]
  })
  return <Card className="dashboard-chart">
    <CardHeader title={t('attendanceTrend')} subtitle={t('dailyStudentAttendance')}
      action={<Select label={t('attendancePeriod')} value={period} onChange={(event) => setPeriod(event.target.value === 'previous' ? 'previous' : 'current')}>
        <option value="current">{t('last7SchoolDays')}</option>
        <option value="previous">{t('previous7SchoolDays')}</option>
      </Select>} />
    <TrendChart key={period} points={points} inspectPlot={inspectPlot} series={t('attendance')} averageLabel={t('periodAverage')} />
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
