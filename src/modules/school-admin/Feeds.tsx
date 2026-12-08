import { Link } from 'react-router'
import { IconChip } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Card, CardHeader } from '../../shared/ui/Primitives'
import { adminPath } from './navigation'

export const activities = [
  { title: ['Class 8 attendance submitted', 'অষ্টম শ্রেণির উপস্থিতি জমা হয়েছে'], detail: ['Section A · Morning shift', 'শাখা ক · প্রভাতী পালা'], time: '2026-12-07T10:18:00+06:00', icon: 'attendance', tone: 'green', module: 'attendance' },
  { title: ['December fee payment recorded', 'ডিসেম্বরের ফি জমা হয়েছে'], detail: ['bKash · ৳2,500', 'বিকাশ · ৳২,৫০০'], time: '2026-12-07T09:42:00+06:00', icon: 'wallet', tone: 'amber', module: 'fees' },
  { title: ['Exam routine published', 'পরীক্ষার রুটিন প্রকাশিত হয়েছে'], detail: ['Notice board', 'নোটিশ বোর্ড'], time: '2026-12-07T09:15:00+06:00', icon: 'megaphone', tone: 'purple', module: 'notices' },
] as const

export const events = [
  { date: '2026-12-10', title: ['Guardian meeting', 'অভিভাবক সভা'], detail: ['10:00 AM · School auditorium', 'সকাল ১০টা · বিদ্যালয়ের মিলনায়তন'] },
  { date: '2026-12-13', title: ['Annual exams begin', 'বার্ষিক পরীক্ষা শুরু'], detail: ['Classes 6–10', 'ষষ্ঠ থেকে দশম শ্রেণি'] },
] as const

export function ActivityFeed({ expanded = false }: { expanded?: boolean }) {
  const { t, localize, date } = useCopy()
  return <Card>
    <CardHeader title={t('Recent activity', 'সাম্প্রতিক কার্যক্রম')} action={!expanded && <Link className="dashboard-card-link" to={adminPath + '/activity'}>{t('View all', 'সব দেখুন')}</Link>} />
    <ul className="dashboard-feed">{activities.map((activity) => <li key={activity.module}><Link to={adminPath + '/' + activity.module}>
      <IconChip icon={activity.icon} tone={activity.tone} />
      <span className="dashboard-feed-copy"><strong>{localize(activity.title)}</strong><small>{localize(activity.detail)}</small></span>
      <time dateTime={activity.time}>{date(activity.time, { hour: 'numeric', minute: 'numeric', hour12: true }).toUpperCase()}</time>
    </Link></li>)}</ul>
  </Card>
}

export function EventsFeed({ expanded = false }: { expanded?: boolean }) {
  const { t, localize, date } = useCopy()
  return <Card>
    <CardHeader title={t('Coming up', 'আসন্ন অনুষ্ঠান')} action={!expanded && <Link className="dashboard-card-link" to={adminPath + '/calendar'}>{t('Calendar', 'ক্যালেন্ডার')}</Link>} />
    <ul className="dashboard-feed">{events.map((event) => {
      const detail = <>
        <time className="event-date" dateTime={event.date}><strong>{date(event.date, { day: 'numeric' })}</strong><small>{date(event.date, { month: 'short' })}</small></time>
        <span className="dashboard-feed-copy"><strong>{localize(event.title)}</strong><small>{localize(event.detail)}</small></span>
      </>
      return <li key={event.date}>{expanded ? <div className="dashboard-feed-row">{detail}</div> : <Link to={adminPath + '/calendar'}>{detail}</Link>}</li>
    })}</ul>
  </Card>
}
