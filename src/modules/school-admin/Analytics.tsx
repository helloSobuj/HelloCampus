import { useState } from 'react'
import { Link } from 'react-router'
import { attendance, feeTotals } from '../../core/school-dashboard'
import type { AttendancePeriod, SchoolDashboard } from '../../core/school-dashboard'
import { DonutSummary, TrendChart } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { adminPath } from './navigation'

export function AttendanceAnalytics({ data }: { data: SchoolDashboard }) {
  const [period, setPeriod] = useState<AttendancePeriod>('current')
  const { t, date } = useCopy()
  const points = data.history[period].flatMap((day) => {
    const value = attendance(day)
    return value === null ? [] : [{ id: day.date, label: date(day.date, { month: 'short', day: 'numeric' }), value }]
  })
  return <Card className="dashboard-chart">
    <CardHeader title={t('Attendance trend', 'উপস্থিতির ধারা')} subtitle={t('Daily student attendance', 'শিক্ষার্থীদের দৈনিক উপস্থিতি')}
      action={<Select label={t('Attendance period', 'উপস্থিতির সময়কাল')} value={period} onChange={(event) => setPeriod(event.target.value === 'previous' ? 'previous' : 'current')}>
        <option value="current">{t('Last 7 school days', 'শেষ ৭টি স্কুল দিবস')}</option>
        <option value="previous">{t('Previous 7 school days', 'আগের ৭টি স্কুল দিবস')}</option>
      </Select>} />
    <TrendChart key={period} points={points} series={t('Attendance', 'উপস্থিতি')} averageLabel={t('Period average', 'সময়ের গড়')} />
  </Card>
}

export function FeeAnalytics({ data }: { data: SchoolDashboard }) {
  const { t, money } = useCopy()
  const fees = feeTotals(data.fees)
  const items = [{ label: t('Collected', 'আদায়'), value: money(fees.collected) }, { label: t('Outstanding', 'বকেয়া'), value: money(fees.outstanding) }]
  return <Card className="dashboard-fees">
    <CardHeader title={t('Fee collection', 'ফি আদায়')} subtitle={t('December 2026', 'ডিসেম্বর ২০২৬')}
      action={<Link className="dashboard-card-link" to={adminPath + '/fees'}>{t('Details', 'বিস্তারিত')}</Link>} />
    <DonutSummary percent={fees.percent} label={t('collected', 'আদায় হয়েছে')} legend={items}
      total={{ label: t('Total billed', 'মোট ধার্য'), value: money(fees.total) }} />
  </Card>
}
