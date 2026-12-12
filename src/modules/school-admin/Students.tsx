import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { studentDirectory } from '../../adapters/student-directory'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { summarizeStudentDirectory } from '../../core/student-directory'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { sectionLetterKeys } from '../../shared/i18n/resources'
import type { Section } from '../../core/academic-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Button, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { RosterPhoto } from './RosterPhoto'
import { useSchoolAdminHref } from './navigation'

const pageSize = 15
const statusTones = { present: 'success', late: 'warning', absent: 'error' } as const

export function Students({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const [params] = useSearchParams()
  const studentId = params.get('student')
  const { t, number, decimal, name } = useCopy()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [sectionId, setSectionId] = useState('all')
  const entries = useMemo(() => studentDirectory(tenantId), [tenantId])
  const summary = useMemo(() => summarizeStudentDirectory(entries.map(({ student }) => student)), [entries])
  const enrollment = data.today.present + data.today.late + data.today.absent
  const presentToday = data.today.present + data.today.late

  const sections = useMemo(() => [...new Map(entries.map(({ section }) => [section.id, section])).values()]
    .sort((a, b) => a.grade - b.grade || a.letter.localeCompare(b.letter)), [entries])
  const sectionLabel = (grade: number, letter: Section['letter']) => t('classSection', {
    grade: number(grade), section: t(sectionLetterKeys[letter]),
  })

  if (studentId) {
    const entry = entries.find(({ student }) => student.id === studentId)
    return <StudentProfile entry={entry} section={entry && sectionLabel(entry.section.grade, entry.section.letter)} />
  }

  const query = search.trim().toLocaleLowerCase()
  const filtered = entries.filter(({ student, section }) =>
    (sectionId === 'all' || section.id === sectionId)
    && (!query || name(student.name).toLocaleLowerCase().includes(query) || String(student.roll).includes(query)))

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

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
          onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder={t('search')} />
        <Select label={t('sectionFilter')} value={sectionId} onChange={(event) => { setSectionId(event.target.value); setPage(1) }}>
          <option value="all">{t('allAssignedSections')}</option>
          {sections.map((section) => <option key={section.id} value={section.id}>{sectionLabel(section.grade, section.letter)}</option>)}
        </Select>
      </div>
      {filtered.length
        ? <DataTable caption={t('roster')}
            columns={[t('studentName'), t('class'), t('room'), t('rollNumber'), t('status'), t('currentTerm'), t('previousTerm')]}
            rows={visible.map(({ student, section }) => ({
              id: student.id,
              values: [
                <Link className="roster-link" to={href('students') + '&' + new URLSearchParams({ student: student.id })}>
                  <RosterPhoto src={student.photoUrl} />
                  <span><strong>{name(student.name)}</strong><small>{sectionLabel(section.grade, section.letter)} · {t('rollNumber')} {number(student.roll)}</small></span>
                </Link>,
                sectionLabel(section.grade, section.letter),
                t('roomLabel', { room: number(section.room) }),
                number(student.roll),
                <Badge tone={statusTones[student.status]}>{t(student.status)}</Badge>,
                number(student.results.currentTerm),
                number(student.results.previousTerm),
              ],
            }))} />
        : <Feedback status="empty" title={t('noMatchingRows')} />}
      {pages > 1 && <div className="student-pagination">
        <Button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t('previousPage')}</Button>
        <span aria-live="polite">{t('pageOf', { page: number(currentPage), total: number(pages) })}</span>
        <Button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>{t('nextPage')}</Button>
      </div>}
    </Card>
  </>
}

function StudentProfile({ entry, section }: { entry?: ReturnType<typeof studentDirectory>[number]; section?: string }) {
  const { t, number, name } = useCopy()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  if (!entry) return <Feedback status="empty" title={t('studentUnavailable')} />
  return <Card>
    <div className="roster-profile-heading"><RosterPhoto src={entry.student.photoUrl} /><div>
      <p className="hc-caption">{t('studentProfile')}</p><h2 ref={heading} tabIndex={-1}>{name(entry.student.name)}</h2>
    </div></div>
    <dl className="roster-profile-details">
      <div><dt>{t('class')}</dt><dd>{section}</dd></div>
      <div><dt>{t('rollNumber')}</dt><dd>{number(entry.student.roll)}</dd></div>
      <div><dt>{t('room')}</dt><dd>{number(entry.section.room)}</dd></div>
      <div><dt>{t('attendance')}</dt><dd><Badge tone={statusTones[entry.student.status]}>{t(entry.student.status)}</Badge></dd></div>
      <div><dt>{t('currentTerm')}</dt><dd>{number(entry.student.results.currentTerm)}</dd></div>
      <div><dt>{t('previousTerm')}</dt><dd>{number(entry.student.results.previousTerm)}</dd></div>
    </dl>
  </Card>
}
