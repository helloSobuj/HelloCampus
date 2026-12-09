import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { providerDashboardService, sampleRegistration } from '../../adapters/provider-dashboard'
import { summarizeProvider } from '../../core/provider-dashboard'
import type { OperationalAlert, ProviderSnapshot, SupportTicket } from '../../core/provider-dashboard'
import { dashboardKey } from '../../core/workspace'
import type { ProviderWorkspace } from '../../core/workspace'
import { MetricCard } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import type { TranslationKey } from '../../shared/i18n/resources'
import { Dialog } from '../../shared/ui/Dialog'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Feedback } from '../../shared/ui/Primitives'
import { PlanDistribution, PluginAdoption, RegistrationTrend } from './Analytics'
import { OperationalAlerts, SupportTickets, SystemHealth } from './Operations'
import { Registrations } from './Registrations'
import { providerNavigation, providerPath } from './navigation'
import './provider-dashboard.css'

type Review = { kind: 'register' } | { kind: 'ticket'; ticket: SupportTicket } | { kind: 'alert'; alert: OperationalAlert }

function ProviderMetrics({ totals }: { totals: ReturnType<typeof summarizeProvider> }) {
  const { t, money, number } = useCopy()
  const metrics = [
    ['totalSchools', number(totals.total), 'allRegisteredSchools', 'school', 'blue', 'schools'],
    ['activeSchools', number(totals.active), 'activeSubscriptions', 'check', 'green', 'schools?status=active'],
    ['inactiveSchools', number(totals.inactive), 'noActiveSubscription', 'info', 'amber', 'schools?status=inactive'],
    ['totalStudents', number(totals.students), 'enrolledAcrossSchools', 'student', 'blue', 'schools'],
    ['platformUsers', number(totals.users), 'accountsAcrossSchools', 'users', 'purple', 'schools'],
    ['monthlyRecurringRevenue', money(totals.mrr), 'activePaidPlans', 'wallet', 'blue', 'subscriptions'],
  ] as const

  return <section className="provider-metrics" aria-label={t('platformOverview')}>
    {metrics.map(([title, value, caption, icon, tone, path]) =>
      <MetricCard key={title} title={t(title)} value={value} caption={t(caption)} icon={icon} tone={tone} to={providerPath + '/' + path} />,
    )}
  </section>
}

function Dashboard({ context, snapshot }: { context: ProviderWorkspace; snapshot: ProviderSnapshot }) {
  const { t, date, number } = useCopy()
  const { module } = useParams()
  const client = useQueryClient()
  const [review, setReview] = useState<Review | null>(null)
  const [notice, setNotice] = useState<TranslationKey>()
  const { schools, tickets, alerts, services, lastCheck } = snapshot
  const totals = summarizeProvider(schools)
  const entry = providerNavigation.modules.find(({ id }) => module === id)
  const health = { services, lastCheck }
  const supportTickets = <SupportTickets tickets={tickets} onReview={(ticket) => setReview({ kind: 'ticket', ticket })} />
  const alertList = <OperationalAlerts alerts={alerts} onReview={(alert) => setReview({ kind: 'alert', alert })} />
  const register = <Button variant="primary" onClick={() => setReview({ kind: 'register' })}><Icon name="school" size={17} />{t('simulateRegistration')}</Button>

  function apply(action: Review) {
    const key = dashboardKey(context)
    client.setQueryData<ProviderSnapshot>(key, (data) => {
      if (!data) return data
      switch (action.kind) {
        case 'register': return { ...data, schools: [...data.schools, sampleRegistration(data.schools, data.date)] }
        case 'ticket': return { ...data, tickets: data.tickets.map((ticket) => ticket.id === action.ticket.id ? { ...ticket, resolved: true } : ticket) }
        case 'alert': return { ...data, alerts: data.alerts.map((alert) => alert.id === action.alert.id ? { ...alert, acknowledged: true } : alert) }
      }
    })
    setNotice(action.kind === 'register' ? 'schoolAdded' : action.kind === 'ticket' ? 'ticketResolved' : 'alertAcknowledged')
    setReview(null)
  }

  let detail
  switch (module) {
    case 'schools': detail = <Registrations schools={schools} expanded />; break
    case 'subscriptions': detail = <PlanDistribution distribution={totals.distribution} active={totals.active} expanded />; break
    case 'plugins': detail = <PluginAdoption schools={schools} active={totals.active} expanded />; break
    case 'support': detail = <div className="provider-section-grid">{supportTickets}{alertList}</div>; break
    case 'health': detail = <div className="provider-section-grid"><SystemHealth {...health} expanded />{alertList}</div>; break
    default: detail = <Feedback status="empty" title={t('moduleUnavailable')} />
  }

  const linkedSchool = review?.kind === 'ticket' ? schools.find((school) => school.id === review.ticket.schoolId) : undefined
  return <div className="provider-dashboard">
    {module ? <>
      <Link className="provider-link" to={providerPath}><Icon name="arrow" />{t('backToOverview')}</Link>
      <header className="provider-subheading"><div><p className="provider-demo-label">{t('simulatedWorkspace')}</p><h1>{t(entry?.label ?? 'moduleUnavailable')}</h1></div>{module === 'schools' && register}</header>
      {notice && <Feedback status="success" title={t(notice)} />}
      {module === 'subscriptions' && <ProviderMetrics totals={totals} />}
      {detail}
    </> : <>
      <section className="provider-hero">
        <div>
          <p className="provider-demo-label"><span />{t('simulatedWorkspace')}</p>
          <h1>{t('platformOverview')}</h1>
          <p className="provider-hero-description">{t('providerOverviewDetail')}</p>
          <div className="provider-actions">{register}<Link className="hc-button hc-button-secondary" to={providerPath + '/schools'}>{t('schools')}</Link></div>
        </div>
        <div className="provider-snapshot"><Icon name="calendar" /><div><p>{t('reportingSnapshot')}</p><time dateTime={snapshot.date}>{date(snapshot.date, { day: 'numeric', month: 'long', year: 'numeric' })}</time></div></div>
      </section>
      {notice && <Feedback status="success" title={t(notice)} />}
      <ProviderMetrics totals={totals} />
      <div className="provider-section-grid"><RegistrationTrend schools={schools} /><PlanDistribution distribution={totals.distribution} active={totals.active} /></div>
      <div className="provider-section-grid"><Registrations schools={schools} /><PluginAdoption schools={schools} active={totals.active} /></div>
      <div className="provider-operations-grid">{supportTickets}{alertList}<SystemHealth {...health} /></div>
    </>}
    {review && <Dialog title={t(review.kind === 'register' ? 'simulateRegistration' : review.kind === 'ticket' ? review.ticket.subject : review.alert.subject)} onClose={() => setReview(null)}>
      <div className="provider-review-detail">
        {review.kind === 'register' && <><p>{t('registrationPreview')}</p><Button variant="primary" onClick={() => apply(review)}>{t('addSampleSchool')}</Button></>}
        {review.kind === 'ticket' && <>
          <p className="hc-caption">{review.ticket.id}{linkedSchool && ' · ' + t(linkedSchool.name, { number: number(linkedSchool.ordinal) })}</p>
          <p>{t('simulatedWorkspace')}</p>
          {review.ticket.resolved ? <Badge tone="success">{t('resolved')}</Badge> : <Button variant="primary" onClick={() => apply(review)}>{t('resolveDemoTicket')}</Button>}
        </>}
        {review.kind === 'alert' && <>
          <p>{t(review.alert.detail)}</p>
          {review.alert.acknowledged ? <Badge>{t('acknowledged')}</Badge> : <Button variant="primary" onClick={() => apply(review)}>{t('acknowledgeDemoAlert')}</Button>}
        </>}
      </div>
    </Dialog>}
  </div>
}

export default function ProviderDashboard({ context }: { context: ProviderWorkspace }) {
  const { t } = useCopy()
  const query = useQuery({
    queryKey: dashboardKey(context),
    queryFn: ({ signal }) => providerDashboardService.load(context, signal),
    staleTime: Infinity, gcTime: Infinity, retry: false,
  })
  if (query.isPending) return <Feedback status="loading" title={t('loadingTheDemo')} />
  if (query.isError) return <Feedback status="error" title={t('providerLoadFailed')} action={<Button onClick={() => void query.refetch()}>{t('tryAgain')}</Button>} />
  if (!query.data.schools.length) return <Feedback status="empty" title={t('providerEmpty')} />
  return <Dashboard snapshot={query.data} context={context} />
}
