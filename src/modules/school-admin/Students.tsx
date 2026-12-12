import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { studentDirectory } from '../../adapters/student-directory'
import type { SchoolDashboard } from '../../core/school-dashboard'
import type { StudentDirectoryEntry } from '../../core/student-directory'
import { summarizeStudentDirectory } from '../../core/student-directory'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { workspaceHref } from '../../shared/layout/navigation'
import { useCopy } from '../../shared/i18n/i18n'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { adminPath, useSchoolAdminHref } from './navigation'

const statusTones = { present: 'success', late: 'warning', absent: 'error' } as const

export function Students({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const { t, number, decimal } = useCopy()
  const [params] = useSearchParams()
  const studentId = params.get('student')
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

  if (studentId !== null) {
    const entry = entries.find(({ student }) => student.id === studentId)
    return <StudentProfile key={studentId} entry={entry} backHref={href('students')}
      section={entry && sectionLabel(entry.section.grade, entry.section.letter)} />
  }

  const query = search.trim().toLocaleLowerCase()
  const filtered = entries.filter(({ student, section }) =>
    (sectionId === 'all' || section.id === sectionId)
    && (!query || t(student.name).toLocaleLowerCase().includes(query) || number(student.roll).includes(query) || String(student.roll).includes(query)))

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
        ? <div className="student-roster"><DataTable caption={t('roster')}
            columns={[t('studentName'), t('class'), t('room'), t('rollNumber'), t('status'), t('currentTerm'), t('previousTerm')]}
            rows={filtered.map(({ student, section }) => ({
              id: student.id,
              values: [
                <Link className="student-link" to={workspaceHref(adminPath, 'students', tenantId) + '&' + new URLSearchParams({ student: student.id })}>
                  <StudentPhoto key={student.id} src={student.photoUrl} />
                  <span>
                    <strong>{t(student.name)}</strong>
                    <small>{sectionLabel(section.grade, section.letter)} · {t('rollNumber')} {number(student.roll)}</small>
                  </span>
                </Link>,
                sectionLabel(section.grade, section.letter),
                t('roomLabel', { room: number(section.room) }),
                number(student.roll),
                <Badge tone={statusTones[student.status]}>{t(student.status)}</Badge>,
                number(student.results.currentTerm),
                number(student.results.previousTerm),
              ],
            }))} /></div>
        : <Feedback status="empty" title={t('noMatchingRows')} />}
    </Card>
  </>
}

function StudentPhoto({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false)
  return <span className="student-photo" aria-hidden="true">
    {src && !failed
      ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      : <Icon name="student" size={22} />}
  </span>
}

function StudentProfile({ entry, section, backHref }: {
  entry?: StudentDirectoryEntry; section?: string; backHref: string;
}) {
  const { t, number } = useCopy()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const student = entry?.student
  return <>
    <Link className="dashboard-card-link" to={backHref}><Icon name="arrow" />{t('backToStudents')}</Link>
    <Card>
      <div className="student-profile-heading">
        {student && <StudentPhoto src={student.photoUrl} />}
        <div>
          <p className="hc-caption">{t('studentProfile')}</p>
          <h2 ref={heading} tabIndex={-1}>{student ? t(student.name) : t('studentUnavailable')}</h2>
        </div>
      </div>
      {entry && <dl className="student-profile-details">
        <div><dt>{t('class')}</dt><dd>{section}</dd></div>
        <div><dt>{t('rollNumber')}</dt><dd>{number(entry.student.roll)}</dd></div>
        <div><dt>{t('room')}</dt><dd>{number(entry.section.room)}</dd></div>
        <div><dt>{t('attendance')}</dt><dd><Badge tone={statusTones[entry.student.status]}>{t(entry.student.status)}</Badge></dd></div>
        <div><dt>{t('currentTerm')}</dt><dd>{number(entry.student.results.currentTerm)}</dd></div>
        <div><dt>{t('previousTerm')}</dt><dd>{number(entry.student.results.previousTerm)}</dd></div>
      </dl>}
    </Card>
  </>
}
