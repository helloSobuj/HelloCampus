import { useMemo, useState } from 'react'
import { studentDirectory } from '../../adapters/student-directory'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { summarizeStudentDirectory } from '../../core/student-directory'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { useSchoolAdminHref } from './navigation'

const statusTones = { present: 'success', late: 'warning', absent: 'error' } as const

export function Students({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const { t, number, decimal } = useCopy()
  const [search, setSearch] = useState('')
  const [sectionId, setSectionId] = useState('all')
  const entries = useMemo(() => studentDirectory(tenantId), [tenantId])
  const summary = useMemo(() => summarizeStudentDirectory(entries.map(({ student }) => student)), [entries])
  const enrollment = data.today.present + data.today.late + data.today.absent
  const presentToday = data.today.present + data.today.late

  const sections = useMemo(() => [...new Map(entries.map(({ section }) => [section.id, section])).values()]
    .sort((a, b) => a.grade - b.grade || a.letter.localeCompare(b.letter)), [entries])
  const sectionLabel = (grade: number, letter: 'a' | 'b') => t('classSection', {
    grade: number(grade), section: t(letter === 'a' ? 'sectionA' : 'sectionB'),
  })

  const query = search.trim().toLocaleLowerCase()
  const filtered = entries.filter(({ student, section }) =>
    (sectionId === 'all' || section.id === sectionId)
    && (!query || t(student.name).toLocaleLowerCase().includes(query) || String(student.roll).includes(query)))

  return <>
    <section className="dashboard-metrics" aria-label={t('studentsSummary')}>
      <MetricCard title={t('students')} value={number(enrollment)}
        caption={t('acrossSections', { count: number(data.sections) })} icon="student" tone="green" to={href('students')} />
      <MetricCard title={t('presentToday')} value={number(presentToday)}
        caption={t('todayAttendanceBreakdown', { late: number(data.today.late), absent: number(data.today.absent) })}
        icon="attendance" tone="blue" to={href('attendance')} />
      <MetricCard title={t('activeSections')} value={number(data.sections)}
        caption={t('sampleRosterCount', { count: number(summary.listed) })} icon="school" tone="amber" to={href('academics')} />
      <MetricCard title={t('performanceAverage')}
        value={summary.currentAverage === null ? '—' : decimal(summary.currentAverage)}
        caption={t('sampleStudentAverageScope', { count: number(summary.listed) })} icon="trend" tone="purple" to={href('academics')} />
    </section>
    <Card>
      <div className="student-filters">
        <Field label={t('studentSearch')} type="search" value={search}
          onChange={(event) => setSearch(event.target.value)} placeholder={t('search')} />
        <Select label={t('sectionFilter')} value={sectionId} onChange={(event) => setSectionId(event.target.value)}>
          <option value="all">{t('allAssignedSections')}</option>
          {sections.map((section) => <option key={section.id} value={section.id}>{sectionLabel(section.grade, section.letter)}</option>)}
        </Select>
      </div>
      {filtered.length
        ? <DataTable caption={t('roster')}
            columns={[t('studentName'), t('class'), t('room'), t('rollNumber'), t('status'), t('currentTerm'), t('previousTerm')]}
            rows={filtered.map(({ student, section }) => ({
              id: student.id,
              values: [
                t(student.name),
                sectionLabel(section.grade, section.letter),
                t('roomLabel', { room: number(section.room) }),
                number(student.roll),
                <Badge tone={statusTones[student.status]}>{t(student.status)}</Badge>,
                number(student.results.currentTerm),
                number(student.results.previousTerm),
              ],
            }))} />
        : <Feedback status="empty" title={t('noMatchingRows')} />}
    </Card>
  </>
}
