import { demoSchoolData } from '../../adapters/demo-school-data'
import { TeacherRollCall } from './OverviewDetails'
import { OverviewAnalytics } from './OverviewAnalytics'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { schoolDashboardService } from '../../adapters/school-dashboard'
import { feeTotals } from '../../core/school-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { dashboardKey } from '../../core/workspace'
import type { SchoolWorkspace } from '../../core/workspace'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { ThemeAccentForm } from '../../shared/theme/ThemeAccentForm'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Card, Feedback, Select } from '../../shared/ui/Primitives'
import { AttendanceAnalytics } from './Analytics'
import { Attendance } from './Attendance'
import { ActivityFeed, EventsFeed } from './Feeds'
import { adminNavigation, useSchoolAdminHref } from './navigation'
import { AttendanceHero, SchoolMetrics } from './Summaries'
import { Students } from './Students'
import { Teachers } from './Teachers'
import './dashboard.css'

function DashboardContent({ data, tenantId }: { data: SchoolDashboard; tenantId: string }) {
  const school = demoSchoolData(tenantId)
  return <div className="dashboard dashboard-overview">
    <AttendanceHero data={data} />
    <SchoolMetrics data={data} staff={school.staff.length} />
    <OverviewAnalytics data={data} school={school} />
    <div className="dashboard-final-row">
      <TeacherRollCall school={school} date={data.today.date} />
      <ActivityFeed activities={data.activities} />
      <EventsFeed events={data.events} />
    </div>
  </div>
}

type ThemePreview = { accent: string; change: (color: string) => void; englishFont: 'default' | 'manrope'; isBlueGlow: boolean; changeFont: (font: 'default' | 'manrope') => void }

function ModulePreview({ data, theme, tenantId }: { data: SchoolDashboard; theme: ThemePreview; tenantId: string }) {
  const href = useSchoolAdminHref()
  const { module } = useParams()
  const { t, number, date, money } = useCopy()
  const entry = adminNavigation.modules.find(({ id }) => module === id)
  const label = entry ? t(entry.label) : t('moduleUnavailable')
  let content: ReactNode

  switch (module) {
    case 'students':
      content = <Students key={tenantId} tenantId={tenantId} data={data} />
      break
    case 'teachers':
      content = <Teachers tenantId={tenantId} data={data} />
      break
    case 'attendance':
      content = <><Attendance tenantId={tenantId} /><details className="attendance-history"><summary>{t('schoolAttendanceHistory')}</summary><AttendanceAnalytics data={data} /><Card><DataTable caption={t('dailyRollCalls')}
        columns={[t('date'), t('present'), t('late'), t('absent')]}
        rows={data.history.current.map((day) => ({ id: day.date, values: [date(day.date, { day: 'numeric', month: 'short' }), number(day.present), number(day.late), number(day.absent)] }))} /></Card></details></>
      break
    case 'fees': {
      const fees = feeTotals(data.fees)
      content = <Card><DataTable caption={t('decemberFeeSummary')} columns={[t('description'), t('amount')]}
        rows={[
          { id: 'collected', values: [t('collected'), money(fees.collected)] },
          { id: 'outstanding', values: [t('outstanding'), money(fees.outstanding)] },
          { id: 'total', values: [t('totalBilled'), money(fees.total)] },
        ]} /></Card>
      break
    }
    case 'calendar':
      content = <EventsFeed events={data.events} expanded />
      break
    case 'activity':
      content = <ActivityFeed activities={data.activities} expanded />
      break
    case 'notices': {
      const notice = data.activities.find((activity) => activity.module === 'notices')
      content = notice ? <Card><h2>{t(notice.title)}</h2><p className="hc-caption">{t('sampleAnnouncementFromTheSchoolNoticeBoard')}</p></Card>
        : <Feedback status="empty" title={t('noNotifications')} />
      break
    }
    case 'settings':
      content = <Card><h2>{t('schoolTheme')}</h2>
        <p className="hc-caption">{t('previewAColorForThisSchoolDuring')}</p>
        {theme.isBlueGlow && <p className="hc-caption">{t('originalThemeSettings')}</p>}
        <ThemeAccentForm value={theme.accent} onChange={theme.change} />
        <Select label={t('englishFont')} value={theme.englishFont} onChange={(event) => theme.changeFont(event.target.value === 'manrope' ? 'manrope' : 'default')}>
          <option value="default">Manrope + Fraunces</option><option value="manrope">Manrope</option>
        </Select>
      </Card>
      break
    default:
      content = <Feedback status="empty" title={t('overviewPreview')}
        detail={t('thisDemoDestinationLinksBackToThe')} />
  }

  return <div className="dashboard">
    <Link className="dashboard-card-link" to={href()}><Icon name="arrow" />{t('backToOverview')}</Link>
    <header className="dashboard-heading"><h1>{label}</h1><Badge>{t('demo')}</Badge></header>
    {content}
  </div>
}

export default function SchoolAdmin({ context, theme }: { context: SchoolWorkspace<'school-admin'>; theme?: ThemePreview }) {
  const { t } = useCopy()
  const query = useQuery({
    queryKey: dashboardKey(context),
    queryFn: ({ signal }) => schoolDashboardService.load(context, signal),
    retry: false,
  })
  if (query.isPending) return <Feedback status="loading" title={t('loadingSchoolData')} />
  if (query.isError) return <Feedback status="error" title={t('schoolDataCouldNotLoad')}
    action={<Button onClick={() => void query.refetch()}>{t('tryAgain')}</Button>} />
  if (!query.data) return <Feedback status="empty" title={t('noSchoolData')} />
  return theme ? <ModulePreview key={context.tenantId} data={query.data} theme={theme} tenantId={context.tenantId} /> : <DashboardContent key={context.tenantId} data={query.data} tenantId={context.tenantId} />
}
