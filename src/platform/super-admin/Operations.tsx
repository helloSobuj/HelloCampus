import { Link } from 'react-router'
import type { OperationalAlert, ProviderSnapshot, SupportTicket } from '../../core/provider-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Button, Card, CardHeader } from '../../shared/ui/Primitives'
import { providerPath } from './navigation'

export function SupportTickets({ tickets, onReview }: { tickets: SupportTicket[]; onReview: (ticket: SupportTicket) => void }) {
  const { t, number } = useCopy()
  return <Card>
    <CardHeader title={t('supportTickets')} action={<Badge tone="warning">{t('openTickets', { count: number(tickets.filter((ticket) => !ticket.resolved).length) })}</Badge>} />
    <ul className="provider-activity">{tickets.map((ticket) => <li key={ticket.id}>
      <Button variant="quiet" onClick={() => onReview(ticket)}>
        <span><strong>{t(ticket.subject)}</strong><small className="hc-caption">{ticket.id}</small></span>
        <Badge tone={ticket.resolved ? 'success' : 'neutral'}>{t(ticket.resolved ? 'resolved' : 'open')}</Badge>
      </Button>
    </li>)}</ul>
  </Card>
}

export function OperationalAlerts({ alerts, onReview }: { alerts: OperationalAlert[]; onReview: (alert: OperationalAlert) => void }) {
  const { t } = useCopy()
  return <Card>
    <CardHeader title={t('operationalAlerts')} />
    <ul className="provider-activity">{alerts.map((alert) => <li key={alert.id}>
      <Button variant="quiet" onClick={() => onReview(alert)}>
        <strong>{t(alert.subject)}</strong>
        <Badge tone={alert.acknowledged ? 'neutral' : 'warning'}>{t(alert.acknowledged ? 'acknowledged' : 'needsReview')}</Badge>
      </Button>
    </li>)}</ul>
  </Card>
}

export function SystemHealth({ services, lastCheck, expanded = false }: Pick<ProviderSnapshot, 'services' | 'lastCheck'> & { expanded?: boolean }) {
  const { t, date, number } = useCopy()
  const operational = services.filter(({ status }) => status === 'operational').length
  return <Card>
    <CardHeader title={t('systemHealth')} subtitle={t('lastSimulatedCheck', { time: date(lastCheck, { hour: 'numeric', minute: 'numeric', hour12: true }) })}
      action={!expanded && <Link className="provider-link" to={providerPath + '/health'}>{t('details')}</Link>} />
    <p className="provider-health-summary">{t('servicesOperational', { count: number(operational), total: number(services.length) })}</p>
    <ul className="provider-activity">{services.map(({ id, label, status }) => <li className="provider-service" key={id}>
      <strong>{t(label)}</strong><Badge tone={status === 'operational' ? 'success' : 'warning'}>{t(status)}</Badge>
    </li>)}</ul>
  </Card>
}
