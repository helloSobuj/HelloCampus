import { useState } from 'react'
import type { ReactNode } from 'react'
import { rollStatuses, sectionRollCall } from '../../core/academic-dashboard'
import type { RollStatus, RosterStudent, Section } from '../../core/academic-dashboard'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { Dialog } from '../../shared/ui/Dialog'
import { Badge, Button, Card, CardHeader, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { DemoCommandButton, RollCounts, useAcademicCopy } from './AcademicCommon'
import type { AcademicCommand } from './AcademicCommon'

const tones = { present: 'success', late: 'warning', absent: 'error' } as const

export function RollCallDialog({ section, students, command, onClose }: {
  section: Section; students: RosterStudent[]; command: AcademicCommand; onClose: () => void
}) {
  const copy = useAcademicCopy()
  const [entries, setEntries] = useState(() => students.map(({ id, status }) => ({ studentId: id, status })))
  return <Dialog title={copy.t('attendancePreview') + ' · ' + copy.section(section)} onClose={onClose}>
    <div className="academic-dialog-content">
      <DataTable caption={copy.t('roster')} columns={[copy.t('rollNumber'), copy.t('studentName'), copy.t('attendance')]}
        rows={students.map((student, index) => ({ id: student.id, values: [
          copy.number(student.roll), copy.name(student.name),
          <Select label={copy.t('attendanceForStudent', { name: copy.name(student.name) })} value={entries[index]?.status}
            onChange={(event) => {
              const status = rollStatuses.find((item) => item === event.target.value)
              if (status) setEntries((current) => current.map((row) => row.studentId === student.id ? { ...row, status } : row))
            }}>
            {rollStatuses.map((status) => <option key={status} value={status}>{copy.t(status)}</option>)}
          </Select>,
        ] }))} />
      <DemoCommandButton action={{ kind: 'roll-call', sectionId: section.id, entries }} command={command} onSaved={onClose}>{copy.t('saveAttendance')}</DemoCommandButton>
    </div>
  </Dialog>
}

export function Roster({ students, section, action }: { students: RosterStudent[]; section: Section; action?: ReactNode }) {
  const copy = useAcademicCopy()
  const [filter, setFilter] = useState<RollStatus | ''>('')
  const [search, setSearch] = useState('')
  const shown = students.filter((student) => (!filter || student.status === filter)
    && (copy.name(student.name).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
      || String(student.roll) === search.trim() || copy.number(student.roll) === search.trim()))
  return <Card>
    <CardHeader title={copy.t('roster')} subtitle={copy.section(section)} action={action} />
    <div className="academic-filters">
      <Field label={copy.t('studentSearch')} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <Select label={copy.t('attendanceFilter')} value={filter} onChange={(event) => setFilter(rollStatuses.find((item) => item === event.target.value) ?? '')}>
        <option value="">{copy.t('allStatuses')}</option>
        {rollStatuses.map((status) => <option key={status} value={status}>{copy.t(status)}</option>)}
      </Select>
    </div>
    {shown.length ? <DataTable caption={copy.t('roster')} columns={[copy.t('studentName'), copy.t('rollNumber'), copy.t('attendance')]}
      rows={shown.map((student) => ({ id: student.id, values: [copy.name(student.name), copy.number(student.roll), <Badge tone={tones[student.status]}>{copy.t(student.status)}</Badge>] }))} />
      : <Feedback status="empty" title={copy.t('noMatchingRows')} />}
  </Card>
}

export function AssignedAttendance({ sections, students, date, command }: {
  sections: Section[]; students: RosterStudent[]; date: string; command: AcademicCommand
}) {
  const copy = useAcademicCopy()
  const [active, setActive] = useState(sections[0]?.id)
  const [editing, setEditing] = useState(false)
  const section = sections.find((item) => item.id === active) ?? sections[0]
  if (!section) return <Feedback status="empty" title={copy.t('noAcademicItems')} />
  const roster = students.filter((student) => student.sectionId === section.id)
  return <div className="academic-stack">
    <Card>
      <CardHeader title={copy.t('attendanceBreakdown')} subtitle={copy.section(section)} action={sections.length > 1 && <Select label={copy.t('sectionFilter')} value={section.id}
        onChange={(event) => setActive(event.target.value)}>
        {sections.map((item) => <option value={item.id} key={item.id}>{copy.section(item)}</option>)}
      </Select>} />
      <RollCounts rollCall={sectionRollCall(roster, date)} />
    </Card>
    <Roster key={section.id} students={roster} section={section} action={<Button onClick={() => setEditing(true)}>{copy.t('markAttendance')}</Button>} />
    {editing && <RollCallDialog section={section} students={roster} command={command} onClose={() => setEditing(false)} />}
  </div>
}
