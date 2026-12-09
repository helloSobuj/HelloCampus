import { useState } from 'react'
import { Link } from 'react-router'
import { months, pluginUsage } from '../../adapters/provider-dashboard'
import { planIds, plans, registrationHistory } from '../../core/provider-dashboard'
import type { SchoolRegistration } from '../../core/provider-dashboard'
import { DistributionList, DataTable, TrendChart } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { providerPath } from './navigation'

export function RegistrationTrend({ schools }: { schools: SchoolRegistration[] }) {
  const [range, setRange] = useState('six')
  const [measure, setMeasure] = useState<'growth' | 'onboarding'>('growth')
  const { t, date, number } = useCopy()
  const history = registrationHistory(schools, range === 'three' ? months.slice(-3) : months)
  const points = history.map((value) => ({
    id: value.month, label: date(value.month + '-01', { month: 'short' }),
    value: measure === 'growth' ? value.cumulative : value.onboarded,
  }))
  const max = Math.ceil((1 + Math.max(...points.map((point) => point.value))) / 3) * 3
  const series = t(measure === 'growth' ? 'cumulativeRegistrations' : 'newRegistrations')

  return <Card>
    <CardHeader title={t(measure === 'growth' ? 'registrationGrowth' : 'onboardingTrend')} subtitle={t('onboardingPeriodDetail')}
      action={<div className="provider-filters">
        <Select label={t('growthMeasure')} value={measure} onChange={(event) => setMeasure(event.target.value === 'onboarding' ? 'onboarding' : 'growth')}>
          <option value="growth">{t('registrationGrowth')}</option>
          <option value="onboarding">{t('onboardingTrend')}</option>
        </Select>
        <Select label={t('reportingPeriod')} value={range} onChange={(event) => setRange(event.target.value)}>
          <option value="six">{t('lastSixMonths')}</option>
          <option value="three">{t('lastThreeMonths')}</option>
        </Select>
      </div>} />
    <TrendChart key={measure + range} points={points} series={series} averageLabel={t('monthlyAverage')} scale={{ min: 0, max, format: number }} />
  </Card>
}

export function PlanDistribution({ distribution, active, expanded = false }: {
  distribution: Record<(typeof planIds)[number], number>; active: number; expanded?: boolean
}) {
  const { t, number, money } = useCopy()
  return <Card>
    <CardHeader title={t('planDistribution')} subtitle={t('planDistributionDetail')} />
    <DistributionList rows={planIds.map((id) => ({
      id, label: t(plans[id].label), count: distribution[id], value: number(distribution[id]),
    }))} total={active} />
    {expanded && <DataTable caption={t('activeSubscriptions')} columns={[t('plan'), t('count'), t('monthlyPrice')]}
      rows={planIds.map((id) => ({ id, values: [t(plans[id].label), number(distribution[id]), money(plans[id].monthly)] }))} />}
  </Card>
}

export function PluginAdoption({ schools, active, expanded = false }: { schools: SchoolRegistration[]; active: number; expanded?: boolean }) {
  const { t, number, decimal } = useCopy()
  return <Card>
    <CardHeader title={t('pluginAdoption')} subtitle={t('pluginAdoptionDetail')}
      action={!expanded && <Link className="provider-link" to={providerPath + '/plugins'}>{t('viewAll')}</Link>} />
    <DistributionList rows={pluginUsage(schools).map(({ id, label, enabled, actions }) => ({
      id, label: t(label), count: enabled, value: active ? decimal(enabled * 100 / active) + '%' : '—',
      detail: t('enabledAt', { count: number(enabled) }) + ' · ' + t('pluginActions', { count: number(actions) }),
    }))} total={active} />
  </Card>
}
