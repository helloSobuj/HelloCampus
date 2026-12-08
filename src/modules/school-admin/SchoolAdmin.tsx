import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { schoolDashboardService } from '../../adapters/school-dashboard'
import { feeTotals } from '../../core/school-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { ThemeAccentForm } from '../../shared/theme/ThemeAccentForm'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Card, Feedback } from '../../shared/ui/Primitives'
import { AttendanceAnalytics, FeeAnalytics } from './Analytics'
import { ActivityFeed, EventsFeed, activities } from './Feeds'
import { adminNavigation, adminPath } from './navigation'
import { AttendanceHero, SchoolMetrics } from './Summaries'
import './dashboard.css'

function DashboardContent({ data }: { data: SchoolDashboard }) {
  const { t, date } = useCopy()
  return <div className="dashboard">
    <header className="dashboard-heading">
      <div><h1>{t('School overview', 'বিদ্যালয় এক নজরে')}</h1>
        <p><Icon name="calendar" size={15} /><time dateTime={data.today.date}>{date(data.today.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
      </div>
      <span className="dashboard-session"><Icon name="book" size={16} />{t('Session', 'শিক্ষাবর্ষ')} {date(data.today.date, { year: 'numeric' })}</span>
    </header>
    <AttendanceHero data={data} />
    <SchoolMetrics data={data} />
    <div className="dashboard-pair"><AttendanceAnalytics data={data} /><FeeAnalytics data={data} /></div>
    <div className="dashboard-pair dashboard-feeds"><ActivityFeed /><EventsFeed /></div>
  </div>
}

type ThemePreview = { accent: string; change: (color: string) => void }

function ModulePreview({ data, theme }: { data: SchoolDashboard; theme: ThemePreview }) {
  const { module } = useParams()
  const { t, localize, number, date, money } = useCopy()
  const entry = adminNavigation.modules.find(({ id }) => module === id)
  const label = entry ? localize(entry.label) : t('Module unavailable', 'মডিউল পাওয়া যায়নি')
  let content: ReactNode

  switch (module) {
    case 'attendance':
      content = <><AttendanceAnalytics data={data} /><Card><DataTable caption={t('Daily roll calls', 'দৈনিক হাজিরা')}
        columns={[t('Date', 'তারিখ'), t('Present', 'উপস্থিত'), t('Late', 'বিলম্বে'), t('Absent', 'অনুপস্থিত')]}
        rows={data.history.current.map((day) => ({ id: day.date, values: [date(day.date, { day: 'numeric', month: 'short' }), number(day.present), number(day.late), number(day.absent)] }))} /></Card></>
      break
    case 'fees': {
      const fees = feeTotals(data.fees)
      content = <Card><DataTable caption={t('December fee summary', 'ডিসেম্বরের ফি সংক্ষিপ্তসার')} columns={[t('Description', 'বিবরণ'), t('Amount', 'পরিমাণ')]}
        rows={[
          { id: 'collected', values: [t('Collected', 'আদায়'), money(fees.collected)] },
          { id: 'outstanding', values: [t('Outstanding', 'বকেয়া'), money(fees.outstanding)] },
          { id: 'total', values: [t('Total billed', 'মোট ধার্য'), money(fees.total)] },
        ]} /></Card>
      break
    }
    case 'calendar':
      content = <EventsFeed expanded />
      break
    case 'activity':
      content = <ActivityFeed expanded />
      break
    case 'notices':
      content = <Card><h2>{localize(activities[2].title)}</h2><p className="hc-caption">{t('Sample announcement from the school notice board.', 'বিদ্যালয়ের নোটিশ বোর্ডের নমুনা ঘোষণা।')}</p></Card>
      break
    case 'settings':
      content = <Card><h2>{t('School theme', 'বিদ্যালয়ের থিম')}</h2>
        <p className="hc-caption">{t('Preview a color for this school during this demo session.', 'এই নমুনা সেশনে বিদ্যালয়ের রং পরীক্ষা করুন।')}</p>
        <ThemeAccentForm value={theme.accent} onChange={theme.change} />
      </Card>
      break
    default:
      content = <Feedback status="empty" title={t('Overview preview', 'সংক্ষিপ্ত নমুনা')}
        detail={t('This demo destination links back to the School Admin overview.', 'এই নমুনা গন্তব্য থেকে বিদ্যালয় প্রশাসকের সংক্ষিপ্তসারে ফেরা যায়।')} />
  }

  return <div className="dashboard">
    <Link className="dashboard-card-link" to={adminPath}><Icon name="arrow" />{t('Back to overview', 'সংক্ষিপ্তসারে ফিরুন')}</Link>
    <header className="dashboard-heading"><h1>{label}</h1><Badge>{t('Demo', 'নমুনা')}</Badge></header>
    {content}
  </div>
}

export default function SchoolAdmin({ schoolId, theme }: { schoolId: string; theme?: ThemePreview }) {
  const { t } = useCopy()
  const query = useQuery({
    queryKey: ['school-admin', schoolId, 'school-admin', 'ready'],
    queryFn: ({ signal }) => schoolDashboardService.load(schoolId, 'ready', signal),
    retry: false,
  })
  if (query.isPending) return <Feedback status="loading" title={t('Loading school data…', 'বিদ্যালয়ের তথ্য লোড হচ্ছে…')} />
  if (query.isError) return <Feedback status="error" title={t('School data could not load', 'বিদ্যালয়ের তথ্য লোড হয়নি')}
    action={<Button onClick={() => void query.refetch()}>{t('Try again', 'আবার চেষ্টা করুন')}</Button>} />
  if (!query.data) return <Feedback status="empty" title={t('No school data', 'বিদ্যালয়ের তথ্য নেই')} />
  return theme ? <ModulePreview key={schoolId} data={query.data} theme={theme} /> : <DashboardContent data={query.data} />
}
