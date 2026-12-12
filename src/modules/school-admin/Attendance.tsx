import { useMemo, useState } from 'react'
import { academicDate } from '../../adapters/academic-fixtures'
import { demoSchools } from '../../adapters/school-dashboard'
import { studentDirectory } from '../../adapters/student-directory'
import { rollStatuses } from '../../core/academic-dashboard'
import type { RollStatus } from '../../core/academic-dashboard'
import { DataTable, IconChip } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Button, Card, CardHeader, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { downloadAttendanceCsv, downloadAttendancePdf } from './attendance-export'

type Marks = Record<string, RollStatus | 'unmarked'>
const statuses = [...rollStatuses, 'unmarked'] as const
const tones = { present: 'green', late: 'amber', absent: 'purple', unmarked: 'blue' } as const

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
  const [day, setDay] = useState(academicDate)
  const { t, number } = useCopy()
  const roster = useMemo(() => studentDirectory(tenantId), [tenantId])
  const sections = [...new Map(roster.map(({ section }) => [section.id, section])).values()]
  const [sectionId, setSectionId] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const storageKey = 'hellocampus:school-attendance:' + tenantId + ':' + day
  const [saved, setSaved] = useState(() => loadMarks(storageKey))
  const [draft, setDraft] = useState<Marks>({})
  const [message, setMessage] = useState<'attendanceSaved' | 'attendanceSaveFailed' | 'attendanceExportFailed'>()
  const [exporting, setExporting] = useState(false)
  const school = demoSchools.find(({ id }) => id === tenantId)
  const schoolName = school ? t(school.name) : tenantId
  const dirty = Object.keys(draft).length > 0
  const sectionLabel = ({ grade, letter }: (typeof sections)[number]) =>
    t('classSection', { grade: number(grade), section: t(letter === 'a' ? 'sectionA' : 'sectionB') })

  const classRows = roster.filter(({ section }) => sectionId === 'all' || section.id === sectionId).map((entry) => ({
    ...entry, status: saved[entry.student.id] ?? (day === academicDate ? entry.student.status : 'unmarked' as const),
  }))
  const visible = classRows.filter(({ status }) => statusFilter === 'all' || status === statusFilter)

  function save() {
    const next = { ...saved, ...draft }
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(next)
      setDraft({})
      setMessage('attendanceSaved')
    } catch {
      setMessage('attendanceSaveFailed')
    }
  }

  async function exportReport(format: 'csv' | 'pdf') {
    if (dirty || !visible.length || exporting) return
    const report = {
      title: t('attendanceReport'),
      school: schoolName,
      date: day,
      columns: [t('rollNumber'), t('studentName'), t('class'), t('status')],
      rows: visible.map(({ student, section, status }) =>
        [String(student.roll), t(student.name), sectionLabel(section), t(status)]),
    }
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
    <section aria-label={t('attendanceSummary')}>
      <h2 className="attendance-summary-title">{t('attendanceSummary')}</h2>
      <p className="hc-caption attendance-scope">{t('attendanceSummaryScope')}</p>
      <div className="dashboard-metrics">
        {statuses.map((status) => <Card key={status} className="attendance-stat">
          <div className="hc-metric-name"><IconChip icon="attendance" tone={tones[status]} />{t(status)}</div>
          <strong className="hc-metric-value hc-number">{number(classRows.filter((row) => row.status === status).length)}</strong>
        </Card>)}
      </div>
    </section>
    <Card>
      <CardHeader title={t('studentRollCall')} subtitle={t('attendanceSessionScope')} />
      <div className="attendance-filters">
        <div className="attendance-filter-control">
          <span className="attendance-filter-label" aria-hidden="true">{t('class')}</span>
          <Select label={t('class')} aria-label={t('class')} value={sectionId} onChange={(event) => setSectionId(event.target.value)}>
            <option value="all">{t('allAssignedSections')}</option>
            {sections.map((section) => <option key={section.id} value={section.id}>{sectionLabel(section)}</option>)}
          </Select>
        </div>
        <Field label={t('date')} type="date" value={day} disabled={dirty}
          onChange={(event) => {
            const value = event.target.value
            if (!value) return
            setDay(value)
            setSaved(loadMarks('hellocampus:school-attendance:' + tenantId + ':' + value))
            setMessage(undefined)
          }} />
        <div className="attendance-filter-control">
          <span className="attendance-filter-label" aria-hidden="true">{t('status')}</span>
          <Select label={t('status')} aria-label={t('status')} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">{t('allStatuses')}</option>
            {statuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
          </Select>
        </div>
      </div>
      <div className="attendance-toolbar">
        <p className="hc-caption">{t('attendanceRowCount', { count: number(visible.length) })}</p>
        <div className="attendance-actions">
          <Button disabled={dirty || !visible.length || exporting} onClick={() => void exportReport('csv')}>{t('downloadAttendanceCsv')}</Button>
          <Button disabled={dirty || !visible.length || exporting} onClick={() => void exportReport('pdf')}>{t('downloadAttendancePdf')}</Button>
        </div>
      </div>
      {visible.length ? <div className="attendance-table"><DataTable caption={t('roster')}
        columns={[t('studentName'), t('class'), t('status')]}
        rows={visible.map(({ student, section, status }) => ({
          id: student.id,
          values: [
            <span className="attendance-student"><strong>{t(student.name)}</strong><small>{t('rollNumber')} {number(student.roll)}</small>
              <small className="attendance-mobile-class">{sectionLabel(section)}</small></span>,
            sectionLabel(section),
            <select className="attendance-mark" aria-label={t('attendanceForRosterStudent', {
              name: t(student.name), section: sectionLabel(section), roll: number(student.roll),
            })} value={draft[student.id] ?? status} onChange={(event) => {
              const value = statuses.find((item) => item === event.target.value)
              if (!value) return
              setMessage(undefined)
              setDraft((previous) => {
                const next = { ...previous }
                if (value === status) delete next[student.id]
                else next[student.id] = value
                return next
              })
            }}>
              {statuses.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </select>,
          ],
        }))} /></div> : <Feedback status="empty" title={t('noMatchingRows')} />}
      <div className={dirty ? 'attendance-save attendance-save-pending' : 'attendance-save'}>
        <div className="attendance-actions">
          <Button variant="primary" disabled={!dirty} onClick={save}>{t('saveAttendance')}</Button>
          {dirty && <Button onClick={() => { setDraft({}); setMessage(undefined) }}>{t('discardAttendance')}</Button>}
        </div>
        <p role="status" className="hc-caption attendance-scope">{message ? t(message) : dirty ? t('attendancePending') : ''}</p>
      </div>
    </Card>
  </>
}
