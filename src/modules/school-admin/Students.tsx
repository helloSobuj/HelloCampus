import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowDownUp, Eye, LayoutGrid, List, MoreVertical, Pencil, Search, SlidersHorizontal, Trash2 } from 'lucide-react'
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
const sortOptions = {
  class: 'sortStudentsByClass',
  nameAsc: 'sortStudentsByNameAsc',
  nameDesc: 'sortStudentsByNameDesc',
  attendance: 'sortStudentsByAttendance',
} as const
type StudentSort = keyof typeof sortOptions
type RosterEntry = ReturnType<typeof studentRoster>[number]

export function Students({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const [params] = useSearchParams()
  const studentId = params.get('student')
  const { t, number, decimal, name, locale } = useCopy()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [sectionId, setSectionId] = useState('all')
  const [feeStatus, setFeeStatus] = useState('all')
  const [sort, setSort] = useState<StudentSort>('class')
  const [cardView, setCardView] = useState(false)
  const [mobileDetailsId, setMobileDetailsId] = useState<string>()
  const [filterOpen, setFilterOpen] = useState(false)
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
  const filtered = entries.filter(({ student, section, displayId, guardian, fee }) =>
    (sectionId === 'all' || section.id === sectionId)
    && (feeStatus === 'all' || fee === feeStatus)
    && [studentName(student), displayId, guardian ? name(guardian) : '', String(student.roll)]
      .some((value) => value.toLocaleLowerCase().includes(query)))
  const collator = new Intl.Collator(locale)
  filtered.sort((a, b) => a.section.grade - b.section.grade || a.section.letter.localeCompare(b.section.letter)
    || (sort === 'attendance' ? (b.attendancePercent ?? -1) - (a.attendancePercent ?? -1)
      : sort === 'class' ? a.student.roll - b.student.roll
        : (sort === 'nameAsc' ? 1 : -1) * collator.compare(studentName(a.student), studentName(b.student))))

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const viewLabel = t(cardView ? 'studentListView' : 'studentCardView')
  const ViewIcon = cardView ? List : LayoutGrid
  const hasFilters = sectionId !== 'all' || feeStatus !== 'all'
  const rows = visible.map(({ student, section, displayId, photoUrl, guardian, attendancePercent, fee }) => ({
    id: student.id,
    identity: <Link className="roster-link" to={profileHref(student.id)}>
      <RosterPhoto src={photoUrl} />
      <span><strong>{studentName(student)}</strong><small>{displayId}</small></span>
    </Link>,
    classLabel: sectionLabel(section.grade, section.letter),
    sectionGroup: `${section.grade}-${section.letter}`,
    sectionHeading: sectionLabel(section.grade, section.letter),
    photoUrl,
    displayId,
    displayName: studentName(student),
    guardianLabel: guardian ? name(guardian) : 'â€”',
    attendance: attendancePercent === null ? 'â€”' : <span className="student-attendance" data-low={attendancePercent < 85}>
      <span className="student-attendance-track" aria-hidden="true"><span style={{ width: attendancePercent + '%' }} /></span>
      <span>{number(attendancePercent)}%</span>
    </span>,
    fees: fee ? <Badge tone={feeTones[fee]}>{t(fee)}</Badge> : 'â€”',
    status: t(student.status),
    statusDot: <span className="student-status" data-status={student.status} title={t(student.status)}>
      <span className="hc-visually-hidden">{t(student.status)}</span>
    </span>,
    actions:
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
  }))
  const groupedRows = rows.reduce<{ key: string; label: string; rows: typeof rows }[]>((groups, row) => {
    const previous = groups[groups.length - 1]
    if (previous?.key === row.sectionGroup) previous.rows.push(row)
    else groups.push({ key: row.sectionGroup, label: row.sectionHeading, rows: [row] })
    return groups
  }, [])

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
        value={summary.currentAverage === null ? 'â€”' : decimal(summary.currentAverage)}
        caption={t('sampleStudentAverageScope', { count: number(summary.listed) })} icon="trend" tone="purple" to={href('academics')} />
    </section>
    <Card>
      <div className="student-toolbar">
        <Button className="student-toolbar-icon" aria-label={t('filterStudents')} title={t('filterStudents')}
          aria-haspopup="dialog" data-active={hasFilters} onClick={() => setFilterOpen(true)}>
          <SlidersHorizontal size={18} aria-hidden="true" />
        </Button>
        <label className="student-toolbar-search">
          <span className="hc-visually-hidden">{t('searchStudents')}</span>
          <Search size={16} aria-hidden="true" />
          <input className="hc-input" type="search" placeholder={t('search')} value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
        </label>
        <div className="student-toolbar-sort">
          <ArrowDownUp size={15} aria-hidden="true" />
          <Select label={t('sortStudents')} value={sort} onChange={(event) => {
            setSort(event.target.value as StudentSort)
            setPage(1)
          }}>
            {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </Select>
        </div>
        <Button className="student-toolbar-icon" aria-label={viewLabel} title={viewLabel}
          onClick={() => setCardView((current) => !current)}>
          <ViewIcon size={18} aria-hidden="true" />
        </Button>
      </div>
      {rows.length === 0 ? <Feedback status="empty" title={t('noMatchingRows')} />
        : cardView ? <div className="student-groups" aria-label={t('roster')}>
          {groupedRows.map((group) => <section className="student-group" key={group.key} aria-label={group.label}>
            <h3 className="student-group-heading">{group.label}</h3>
            <ul className="student-card-grid">
          {group.rows.map((row) => <li className="student-card" key={row.id}>
            {row.identity}
            <dl>
              <div><dt>{t('class')}</dt><dd>{row.classLabel}</dd></div>
              <div><dt>{t('guardian')}</dt><dd>{row.guardianLabel}</dd></div>
              <div><dt>{t('studentAttendancePercent')}</dt><dd>{row.attendance}</dd></div>
              <div><dt>{t('fees')}</dt><dd>{row.fees}</dd></div>
              <div><dt>{t('status')}</dt><dd>{row.status}</dd></div>
            </dl>
            {row.actions}
          </li>)}
            </ul>
          </section>)}
        </div> : <div className="student-directory">
          <div className="student-desktop-groups">
          {groupedRows.map((group) => <section className="student-group" key={group.key} aria-label={group.label}>
            <h3 className="student-group-heading">{group.label}</h3>
          <DataTable caption={t('roster')} hideCaption
            columns={[t('studentName'), t('class'), t('guardian'), t('studentAttendancePercent'), t('fees'), t('status'), t('studentActions')]}
            rows={group.rows.map((row) => ({
              id: row.id,
              values: [row.identity, row.classLabel, row.guardianLabel, row.attendance, row.fees, row.statusDot, row.actions],
            }))} />
          </section>)}
          </div>
          <div className="student-mobile-groups" aria-label={t('roster')}>
            {groupedRows.map((group) => <section className="student-group" key={group.key} aria-label={group.label}>
              <h3 className="student-group-heading">{group.label}</h3>
              <ul className="student-mobile-list">
                {group.rows.map((row) => <li className="student-mobile-row" key={row.id}>
                  <Link className="student-mobile-identity" to={profileHref(row.id)}>
                    <RosterPhoto src={row.photoUrl} />
                    <span><strong>{row.displayName}</strong>
                      <small>{row.classLabel} Â· {row.displayId}</small></span>
                  </Link>
                  <Button className="student-mobile-more" aria-label={t('moreStudentDetails', { name: row.displayName })}
                    aria-controls={`student-details-${row.id}`} aria-expanded={mobileDetailsId === row.id}
                    onKeyDown={(event) => { if (event.key === 'Escape') setMobileDetailsId(undefined) }}
                    onClick={() => setMobileDetailsId((current) => current === row.id ? undefined : row.id)}>
                    <MoreVertical size={19} aria-hidden="true" />
                  </Button>
                  {mobileDetailsId === row.id && <div id={`student-details-${row.id}`} className="student-mobile-popover" role="group" aria-label={t('studentDetails')}>
                    <dl>
                      <div><dt>{t('studentId')}</dt><dd>{row.displayId}</dd></div>
                      <div><dt>{t('guardian')}</dt><dd>{row.guardianLabel}</dd></div>
                      <div><dt>{t('studentAttendancePercent')}</dt><dd>{row.attendance}</dd></div>
                      <div><dt>{t('fees')}</dt><dd>{row.fees}</dd></div>
                      <div><dt>{t('status')}</dt><dd>{row.status}</dd></div>
                    </dl>
                    {row.actions}
                  </div>}
                </li>)}
              </ul>
            </section>)}
          </div>
        </div>}
      {pages > 1 && <div className="student-pagination">
        <Button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t('previousPage')}</Button>
        <span aria-live="polite">{t('pageOf', { page: number(currentPage), total: number(pages) })}</span>
        <Button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>{t('nextPage')}</Button>
      </div>}
    </Card>
    {filterOpen && <Dialog title={t('filterStudents')} onClose={() => setFilterOpen(false)}>
      <div className="student-roster-form">
        <label className="hc-field">
          {t('sectionFilter')}
          <select className="hc-input" value={sectionId} onChange={(event) => { setSectionId(event.target.value); setPage(1) }}>
            <option value="all">{t('allAssignedSections')}</option>
            {sections.map((section) => <option key={section.id} value={section.id}>{sectionLabel(section.grade, section.letter)}</option>)}
          </select>
        </label>
        <label className="hc-field">
          {t('filterStudentFees')}
          <select className="hc-input" value={feeStatus} onChange={(event) => { setFeeStatus(event.target.value); setPage(1) }}>
            <option value="all">{t('allStudentFees')}</option>
            <option value="paid">{t('paid')}</option>
            <option value="partial">{t('partial')}</option>
            <option value="unpaid">{t('unpaid')}</option>
          </select>
        </label>
        <div className="student-row-actions">
          <Button disabled={!hasFilters} onClick={() => { setSectionId('all'); setFeeStatus('all'); setPage(1) }}>
            {t('clearStudentFilters')}
          </Button>
          <Button variant="primary" onClick={() => setFilterOpen(false)}>{t('close')}</Button>
        </div>
      </div>
    </Dialog>}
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

