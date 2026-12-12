import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { studentRoster } from '../../adapters/student-directory'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { summarizeStudentDirectory } from '../../core/student-directory'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { sectionLetterKeys } from '../../shared/i18n/resources'
import type { Section } from '../../core/academic-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Button, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { Dialog } from '../../shared/ui/Dialog'
import { RosterPhoto } from './RosterPhoto'
import { useSchoolAdminHref } from './navigation'

const pageSize = 15
const statusTones = { present: 'success', late: 'warning', absent: 'error' } as const
const feeTones = { paid: 'success', partial: 'warning', unpaid: 'error' } as const
type RosterEntry = ReturnType<typeof studentRoster>[number]

export function Students({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const [params] = useSearchParams()
  const studentId = params.get('student')
  const { t, number, decimal, name } = useCopy()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [sectionId, setSectionId] = useState('all')
  const roster = useMemo(() => studentRoster(tenantId), [tenantId])
  const [changes, setChanges] = useState<Record<string, string | null>>({})
  const [action, setAction] = useState<{ kind: 'edit' | 'delete'; student: RosterEntry['student'] }>()
  const [draftName, setDraftName] = useState('')
  const entries = useMemo(() => roster.filter(({ student }) => changes[student.id] !== null), [roster, changes])
  const summary = useMemo(() => summarizeStudentDirectory(entries.map(({ student }) => student)), [entries])
  const enrollment = data.today.present + data.today.late + data.today.absent
  const presentToday = data.today.present + data.today.late

  const sections = useMemo(() => [...new Map(roster.map(({ section }) => [section.id, section])).values()]
    .sort((a, b) => a.grade - b.grade || a.letter.localeCompare(b.letter)), [roster])
  const sectionLabel = (grade: number, letter: Section['letter']) => t('classSection', {
    grade: number(grade), section: t(sectionLetterKeys[letter]),
  })
  const studentName = (student: RosterEntry['student']) => changes[student.id] ?? name(student.name)
  const rosterHref = href('students')
  const profileHref = (id: string) =>
    rosterHref + (rosterHref.includes('?') ? '&' : '?') + new URLSearchParams({ student: id })

  if (studentId) {
    const entry = entries.find(({ student }) => student.id === studentId)
    return <StudentProfile key={studentId} entry={entry} displayName={entry && studentName(entry.student)}
      section={entry && sectionLabel(entry.section.grade, entry.section.letter)} />
  }

  const query = search.trim().toLocaleLowerCase()
  const filtered = entries.filter(({ student, section, displayId, guardian }) =>
    (sectionId === 'all' || section.id === sectionId)
    && [studentName(student), displayId, guardian ? name(guardian) : '', String(student.roll)]
      .some((value) => value.toLocaleLowerCase().includes(query)))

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
        ? <div className="student-directory"><DataTable caption={t('roster')}
            columns={[t('studentName'), t('class'), t('guardian'), t('studentAttendancePercent'), t('fees'), t('status'), t('studentActions')]}
            rows={visible.map(({ student, section, displayId, photoUrl, guardian, attendancePercent, fee }) => ({
              id: student.id,
              values: [
                <Link className="roster-link" to={profileHref(student.id)}>
                  <RosterPhoto src={photoUrl} />
                  <span><strong>{studentName(student)}</strong><small>{displayId}</small></span>
                </Link>,
                sectionLabel(section.grade, section.letter),
                guardian ? name(guardian) : '—',
                attendancePercent === null ? '—' : <span className="student-attendance" data-low={attendancePercent < 85}>
                  <span className="student-attendance-track" aria-hidden="true"><span style={{ width: attendancePercent + '%' }} /></span>
                  <span>{number(attendancePercent)}%</span>
                </span>,
                fee ? <Badge tone={feeTones[fee]}>{t(fee)}</Badge> : '—',
                <span className="student-status" data-status={student.status} title={t(student.status)}>
                  <span className="hc-visually-hidden">{t(student.status)}</span>
                </span>,
                <div className="student-row-actions" role="group" aria-label={t('studentActions')}>
                  <Link className="hc-button hc-button-quiet" to={profileHref(student.id)}
                    aria-label={t('viewRosterStudent', { name: studentName(student) })} title={t('viewRosterStudent', { name: studentName(student) })}>
                    <Eye size={18} aria-hidden="true" />
                  </Link>
                  <Button variant="quiet" aria-label={t('editRosterStudent', { name: studentName(student) })}
                    title={t('editRosterStudent', { name: studentName(student) })} onClick={() => {
                      setDraftName(studentName(student))
                      setAction({ kind: 'edit', student })
                    }}><Pencil size={18} aria-hidden="true" /></Button>
                  <Button variant="quiet" className="student-delete-action" aria-label={t('deleteRosterStudent', { name: studentName(student) })}
                    title={t('deleteRosterStudent', { name: studentName(student) })}
                    onClick={() => setAction({ kind: 'delete', student })}>
                    <Trash2 size={18} aria-hidden="true" />
                  </Button>
                </div>,
              ],
            }))} /></div>
        : <Feedback status="empty" title={t('noMatchingRows')} />}
      {pages > 1 && <div className="student-pagination">
        <Button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t('previousPage')}</Button>
        <span aria-live="polite">{t('pageOf', { page: number(currentPage), total: number(pages) })}</span>
        <Button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>{t('nextPage')}</Button>
      </div>}
    </Card>
    {action && <Dialog title={t(action.kind === 'edit' ? 'editRosterStudent' : 'deleteRosterStudent', { name: studentName(action.student) })}
      onClose={() => setAction(undefined)}>
      <form className="student-roster-form" onSubmit={(event) => {
        event.preventDefault()
        const updatedName = draftName.trim()
        if (action.kind === 'edit' && !updatedName) return
        setChanges((current) => ({ ...current, [action.student.id]: action.kind === 'edit' ? updatedName : null }))
        setAction(undefined)
      }}>
        {action.kind === 'edit'
          ? <Field label={t('studentName')} value={draftName} required maxLength={100}
            onChange={(event) => setDraftName(event.target.value)} />
          : <p>{t('deleteRosterStudentPrompt')}</p>}
        <div className="student-row-actions">
          <Button onClick={() => setAction(undefined)}>{t('close')}</Button>
          <Button variant="primary" type="submit" disabled={action.kind === 'edit' && !draftName.trim()}>
            {t(action.kind === 'edit' ? 'saveRosterStudent' : 'removeRosterStudent')}
          </Button>
        </div>
      </form>
    </Dialog>}
  </>
}

function StudentProfile({ entry, section, displayName }: { entry?: RosterEntry; section?: string; displayName?: string }) {
  const { t, number } = useCopy()
  const href = useSchoolAdminHref()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  if (!entry) return <Feedback status="empty" title={t('studentUnavailable')} />
  return <Card>
    <div className="roster-profile-heading"><RosterPhoto src={entry.photoUrl} /><div>
      <p className="hc-caption">{entry.displayId}</p><h2 ref={heading} tabIndex={-1}>{displayName}</h2>
    </div></div>
    <dl className="roster-profile-details">
      <div><dt>{t('class')}</dt><dd>{section}</dd></div>
      <div><dt>{t('rollNumber')}</dt><dd>{number(entry.student.roll)}</dd></div>
      <div><dt>{t('room')}</dt><dd>{number(entry.section.room)}</dd></div>
      <div><dt>{t('attendance')}</dt><dd><Badge tone={statusTones[entry.student.status]}>{t(entry.student.status)}</Badge></dd></div>
      <div><dt>{t('currentTerm')}</dt><dd>{number(entry.student.results.currentTerm)}</dd></div>
      <div><dt>{t('previousTerm')}</dt><dd>{number(entry.student.results.previousTerm)}</dd></div>
    </dl>
    <Link className="dashboard-card-link" to={href('students')}>{t('returnToStudentRoster')}</Link>
  </Card>
}
