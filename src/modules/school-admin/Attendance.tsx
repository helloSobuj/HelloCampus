import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router'
import { academicDate } from '../../adapters/academic-fixtures'
import { demoSchools } from '../../adapters/school-dashboard'
import { studentDirectory } from '../../adapters/student-directory'
import { teacherDirectory } from '../../adapters/teacher-directory'
import type { Section } from '../../core/academic-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Icon } from '../../shared/ui/Icon'
import { Button, Card, Feedback, Select } from '../../shared/ui/Primitives'
import { downloadAttendanceCsv, downloadAttendancePdf } from './attendance-export'
import { adminPath } from './navigation'
import { RosterPhoto } from './RosterPhoto'
import './roster-attendance.css'

const statusIcons = { present: 'check', absent: 'close', late: 'clock', attendanceLeave: 'leave', unmarked: 'minus' } as const
type Status = keyof typeof statusIcons
type Marks = Record<string, Status>
const statuses = Object.keys(statusIcons) as Status[]

function loadMarks(key: string): Marks {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).filter(([, status]) => statuses.includes(status)))
    }
  } catch {
    // Invalid or unavailable browser storage starts with the demo fixture.
  }
  return {}
}

export function Attendance({ tenantId }: { tenantId: string }) {
  const { t, number, name } = useCopy()
  const [params, setParams] = useSearchParams()
  const day = params.get('day') || academicDate
  const roster = useMemo(() => studentDirectory(tenantId), [tenantId])
  const teachers = useMemo(() => teacherDirectory(tenantId), [tenantId])
  const sections = [...new Map(roster.map(({ section }) => [section.id, section])).values()]
  const selected = sections.find(({ id }) => id === params.get('section'))
  const statusFilter = statuses.find((status) => status === params.get('status')) ?? 'all'
  const storageKey = 'hellocampus:school-attendance:' + tenantId + ':' + day
  const [updates, setUpdates] = useState<Record<string, Marks>>({})
  const saved = updates[day] ?? loadMarks(storageKey)
  const [message, setMessage] = useState<'attendanceSaved' | 'attendanceSaveFailed' | 'attendanceExportFailed'>()
  const [exporting, setExporting] = useState(false)
  const [downloadsOpen, setDownloadsOpen] = useState(false)
  const school = demoSchools.find(({ id }) => id === tenantId)
  const sectionLabel = ({ grade, letter }: Section, key: 'classSection' | 'compactSection' = 'classSection') =>
    t(key, { grade: number(grade), section: t(letter === 'a' ? 'sectionA' : 'sectionB') })

  const classRows = roster.filter(({ section }) => !selected || section.id === selected.id).map((entry) => ({
    ...entry, status: saved[entry.student.id] ?? (day === academicDate ? entry.student.status : 'unmarked' as const),
  }))
  const visible = classRows.filter(({ status }) => statusFilter === 'all' || status === statusFilter)
  const counts = statuses.map((status) => classRows.filter((row) => row.status === status).length)
  const classTeachers = teachers.filter(({ id }) => (selected ? [selected] : sections).some(({ classTeacherId }) => classTeacherId === id))
  const percent = classRows.length ? Math.round(100 * counts[0]! / classRows.length) : 0
  let start = 0
  const segments = statuses.flatMap((status, index) => {
    const count = counts[index]!
    if (!count) return []
    const end = start + 100 * count / classRows.length
    const segment = 'var(--attendance-' + status + ') ' + start + '% ' + end + '%'
    start = end
    return [segment]
  })

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value === 'all') next.delete(key)
    else next.set(key, value)
    setMessage(undefined)
    setParams(next, { replace: true })
  }

  function mark(studentId: string, status: Status) {
    const next = { ...saved, [studentId]: status }
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
      setUpdates((previous) => ({ ...previous, [day]: next }))
      setMessage('attendanceSaved')
    } catch {
      setMessage('attendanceSaveFailed')
    }
  }

  async function exportReport(format: 'csv' | 'pdf') {
    if (!visible.length || exporting) return
    const report = {
      title: t('attendanceReport'),
      school: school ? t(school.name) : tenantId,
      date: day,
      columns: [t('rollNumber'), t('studentName'), t('class'), t('status')],
      rows: visible.map(({ student, section, status }) =>
        [String(student.roll), name(student.name), sectionLabel(section), t(status)]),
    }
    setDownloadsOpen(false)
    document.getElementById('attendance-download')?.focus()
    setMessage(undefined)
    setExporting(true)
    try {
      if (format === 'csv') downloadAttendanceCsv(report, t('date'), t('schoolName'))
      else await downloadAttendancePdf(report, getComputedStyle(document.body).fontFamily)
    } catch {
      setMessage('attendanceExportFailed')
    } finally {
      setExporting(false)
    }
  }

  return <>
    <div className="attendance-toolbar">
      <h1>{t('attendance')}</h1>
      <input className="hc-input attendance-date" aria-label={t('date')} type="date" value={day}
        onChange={(event) => { if (event.target.value) filter('day', event.target.value) }} />
      <div className="attendance-class-select">
        <Select label={t('class')} aria-label={t('class')} value={selected?.id ?? 'all'} onChange={(event) => filter('section', event.target.value)}>
          <option value="all">{t('allClasses')}</option>
          {sections.map((section) => <option key={section.id} value={section.id}>{sectionLabel(section, 'compactSection')}</option>)}
        </Select>
      </div>
      <div className="attendance-class-pills" role="group" aria-label={t('class')}>
        <button type="button" aria-pressed={!selected} onClick={() => filter('section', 'all')}>{t('attendanceAllClassesShort')}</button>
        {sections.map((section) => <button key={section.id} type="button" aria-label={sectionLabel(section)}
          aria-pressed={selected?.id === section.id} onClick={() => filter('section', section.id)}>{sectionLabel(section, 'compactSection')}</button>)}
      </div>
      <div className="attendance-status-filter" data-filtered={statusFilter !== 'all'}>
        <Icon name="filter" />
        <Select label={t('status')} aria-label={t('status')} value={statusFilter} onChange={(event) => filter('status', event.target.value)}>
          <option value="all">{t('allStatuses')}</option>
          {statuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
        </Select>
      </div>
      <details className="attendance-download" open={downloadsOpen} onToggle={(event) => setDownloadsOpen(event.currentTarget.open)}>
        <summary id="attendance-download" className="hc-button hc-button-secondary hc-icon-button"
          aria-label={t('downloadAttendance')} title={t('downloadAttendance')}><Icon name="download" /></summary>
        <div className="attendance-download-options">
          <Button disabled={!visible.length || exporting} onClick={() => void exportReport('csv')}>{t('downloadAttendanceCsv')}</Button>
          <Button disabled={!visible.length || exporting} onClick={() => void exportReport('pdf')}>{t('downloadAttendancePdf')}</Button>
        </div>
      </details>
    </div>
    {message && <p role="status" className={message === 'attendanceSaved' ? 'hc-visually-hidden' : 'hc-caption'}>{t(message)}</p>}
    <div className="attendance-layout">
      <Card className="attendance-roster">
        {visible.length ? <ul aria-label={t('studentRollCall')} className="attendance-list">
          {visible.map(({ student, section, status }) => {
            const label = t('attendanceForRosterStudent', {
              name: name(student.name), section: sectionLabel(section), roll: number(student.roll),
            })
            return <li key={student.id} className="attendance-row">
              <Link className="attendance-person" to={{ pathname: adminPath + '/students', search: new URLSearchParams({ tenant: tenantId, student: student.id }).toString() }}>
                <RosterPhoto src={student.photoUrl} />
                <span><strong>{name(student.name)}</strong><small>{t('rollNumber')} {number(student.roll)} ·{' '}
                  <span className="attendance-section-full">{sectionLabel(section)}</span>
                  <span className="attendance-section-short" aria-label={sectionLabel(section)}>{sectionLabel(section, 'compactSection')}</span>
                </small></span>
              </Link>
              <fieldset className="attendance-radios">
                <legend className="hc-visually-hidden">{label}</legend>
                {statuses.map((value) => <label className="attendance-radio" key={value} data-status={value} title={t(value)}>
                  <input className="hc-visually-hidden" type="radio" name={student.id} aria-label={t(value)}
                    checked={status === value} onChange={() => mark(student.id, value)} />
                  <span><Icon name={statusIcons[value]} size={18} /></span>
                </label>)}
              </fieldset>
              <div className="attendance-status-buttons" role="group" aria-label={label}>
                {statuses.filter((value) => value !== 'unmarked').map((value) => <button key={value} type="button"
                  data-status={value} aria-pressed={status === value} aria-label={t(value)}
                  aria-description={status === value ? t('clearAttendanceMark') : undefined}
                  title={status === value ? t('clearAttendanceMark') : t(value)}
                  onClick={() => mark(student.id, status === value ? 'unmarked' : value)}>
                  <span><Icon name={statusIcons[value]} size={16} /></span>
                </button>)}
              </div>
            </li>
          })}
        </ul> : <Feedback status="empty" title={t('noMatchingRows')} />}
      </Card>
      <Card className="attendance-summary">
        <h2>{t('attendanceSummary')}</h2>
        <div className="attendance-donut" style={{ '--attendance-ring': segments.length ? 'conic-gradient(' + segments.join(', ') + ')' : 'var(--line)' } as CSSProperties}>
          <div><strong>{number(percent)}%</strong><small>{t('present')}</small></div>
        </div>
        <dl className="attendance-legend">
          {statuses.map((status, index) => <div key={status} data-status={status}>
            <dt><span aria-hidden="true" />{t(status)}</dt><dd>{number(counts[index]!)}</dd>
          </div>)}
        </dl>
        <div className="attendance-class-teacher">
          <h3>{t('classTeacher')}</h3>
          {classTeachers.length ? classTeachers.map((teacher) => <Link key={teacher.id} className="attendance-person"
            to={{ pathname: adminPath + '/teachers', search: new URLSearchParams({ tenant: tenantId, teacher: teacher.id }).toString() }}>
            <RosterPhoto src={teacher.photoUrl} teacher />
            <span><strong>{t(teacher.name)}</strong>{!selected && <small>{sections.filter(({ classTeacherId }) =>
              classTeacherId === teacher.id).map((section) => sectionLabel(section)).join(', ')}</small>}</span>
            <Icon name="chevron" size={16} />
          </Link>) : <p className="hc-caption">{t('noClassTeacher')}</p>}
        </div>
      </Card>
    </div>
  </>
}
