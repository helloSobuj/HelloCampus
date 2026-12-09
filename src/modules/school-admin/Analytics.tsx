import { useState } from 'react'
import { Link } from 'react-router'
import { attendance, feeTotals } from '../../core/school-dashboard'
import type { AttendancePeriod, SchoolDashboard } from '../../core/school-dashboard'
import { DonutSummary, TrendChart } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { useSchoolAdminHref } from './navigation'

export function AttendanceAnalytics({ data }: { data: SchoolDashboard }) {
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
    <TrendChart key={period} points={points} series={t('attendance')} averageLabel={t('periodAverage')} />
  </Card>
}

export function FeeAnalytics({ data }: { data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const { t, money } = useCopy()
  const fees = feeTotals(data.fees)
  const items = [{ label: t('collected'), value: money(fees.collected) }, { label: t('outstanding'), value: money(fees.outstanding) }]
  return <Card className="dashboard-fees">
    <CardHeader title={t('feeCollection')} subtitle={t('december2026')}
      action={<Link className="dashboard-card-link" to={href('fees')}>{t('details')}</Link>} />
    <DonutSummary percent={fees.percent} label={t('collected2')} legend={items}
      total={{ label: t('totalBilled'), value: money(fees.total) }} />
  </Card>
}
