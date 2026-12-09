import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { planIds, plans } from '../../core/provider-dashboard'
import type { SchoolRegistration } from '../../core/provider-dashboard'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Card, CardHeader, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { providerPath } from './navigation'

export function Registrations({ schools, expanded = false }: { schools: SchoolRegistration[]; expanded?: boolean }) {
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const filter = params.get('status')
  const status = filter === 'active' || filter === 'inactive' ? filter : 'all'
  const [plan, setPlan] = useState('all')
  const { t, date, number } = useCopy()
  const schoolName = (school: SchoolRegistration) => t(school.name, { number: number(school.ordinal) })
  const sorted = [...schools].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt) || b.ordinal - a.ordinal)
  const shown = expanded ? sorted.filter((school) =>
    (status === 'all' || (status === 'active') === school.active)
    && (plan === 'all' || school.plan === plan)
    && schoolName(school).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  ) : sorted.slice(0, 5)

  return <Card>
    <CardHeader title={t('recentRegistrations')}
      action={!expanded && <Link className="provider-link" to={providerPath + '/schools'}>{t('viewAll')}</Link>} />
    {expanded && <div className="provider-filters provider-table-filters">
      <Field type="search" label={t('searchSchools')} value={query} onChange={(event) => setQuery(event.target.value)} />
      <Select label={t('filterRegistrations')} value={status} onChange={(event) =>
        setParams(event.target.value === 'all' ? {} : { status: event.target.value })}>
        <option value="all">{t('allStatuses')}</option><option value="active">{t('active')}</option><option value="inactive">{t('inactive')}</option>
      </Select>
      <Select label={t('plan')} value={plan} onChange={(event) => setPlan(event.target.value)}>
        <option value="all">{t('allPlans')}</option>
        {planIds.map((id) => <option key={id} value={id}>{t(plans[id].label)}</option>)}
      </Select>
    </div>}
    {shown.length ? <DataTable caption={t('schools')} columns={[t('schoolName'), t('plan'), t('status'), t('registered')]}
      rows={shown.map((school) => ({ id: school.id, values: [
        schoolName(school), t(plans[school.plan].label),
        <Badge tone={school.active ? 'success' : 'neutral'}>{t(school.active ? 'active' : 'inactive')}</Badge>,
        date(school.registeredAt, { day: 'numeric', month: 'short' }),
      ] }))} />
      : <Feedback status="empty" title={t('noSchoolsMatch')} />}
  </Card>
}
