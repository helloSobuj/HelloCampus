import { Link } from 'react-router'
import type { SchoolActivity, SchoolEvent } from '../../core/school-dashboard'
import { IconChip } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader } from '../../shared/ui/Primitives'
import { useSchoolAdminHref } from './navigation'

const activityStyle = {
  attendance: { icon: 'attendance', tone: 'green' },
  fees: { icon: 'wallet', tone: 'amber' },
  notices: { icon: 'megaphone', tone: 'purple' },
} as const

export function ActivityFeed({ activities, expanded = false }: { activities: SchoolActivity[]; expanded?: boolean }) {
  const href = useSchoolAdminHref()
  const { t, date } = useCopy()
  return <Card>
    <CardHeader title={t('recentActivity')} action={!expanded && <Link className="dashboard-card-link" to={href('activity')}>{t('viewAll')}</Link>} />
    <ul className="dashboard-feed">{activities.map((activity) => <li key={activity.module}><Link to={href(activity.module)}>
      <IconChip {...activityStyle[activity.module]} />
      <span className="dashboard-feed-copy"><strong>{t(activity.title)}</strong><small>{t(activity.detail)}</small></span>
      <time dateTime={activity.time}>{date(activity.time, { hour: 'numeric', minute: 'numeric', hour12: true }).toUpperCase()}</time>
    </Link></li>)}</ul>
  </Card>
}

export function EventsFeed({ events, expanded = false }: { events: SchoolEvent[]; expanded?: boolean }) {
  const href = useSchoolAdminHref()
  const { t, date } = useCopy()
  return <Card>
    <CardHeader title={t('comingUp')} action={!expanded && <Link className="dashboard-card-link" to={href('calendar')}>{t('calendar')}</Link>} />
    <ul className="dashboard-feed">{events.map((event) => {
      const detail = <>
        <time className="event-date" dateTime={event.date}><strong>{date(event.date, { day: 'numeric' })}</strong><small>{date(event.date, { month: 'short' })}</small></time>
        <span className="dashboard-feed-copy"><strong>{t(event.title)}</strong><small>{t(event.detail)}</small></span>
      </>
      return <li key={event.date}>{expanded ? <div className="dashboard-feed-row">{detail}</div> : <Link to={href('calendar')}>{detail}</Link>}</li>
    })}</ul>
  </Card>
}
