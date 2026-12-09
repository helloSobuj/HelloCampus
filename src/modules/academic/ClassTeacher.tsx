import { useState } from 'react'
import { averageScore, draftTemplates, homeworkCompletion, sectionRollCall, terms } from '../../core/academic-dashboard'
import type { ClassTeacherOverview, DraftTemplate, LeaveRequest } from '../../core/academic-dashboard'
import { DistributionList } from '../../shared/data-display/DataDisplay'
import { Dialog } from '../../shared/ui/Dialog'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Card, CardHeader, Feedback, Select } from '../../shared/ui/Primitives'
import { AcademicHeader, AgendaPanel, DemoCommandButton, RollCounts, ShowModuleLink, useAcademicCopy } from './AcademicCommon'
import type { AcademicCommand, AcademicHref } from './AcademicCommon'
import { AssignedAttendance, RollCallDialog, Roster } from './Attendance'

function ClassResults({ students }: Pick<ClassTeacherOverview, 'students'>) {
  const copy = useAcademicCopy()
  return <Card>
    <CardHeader title={copy.t('classResults')} subtitle={copy.t('performanceAverage')} />
    <DistributionList total={100} rows={terms.map((term) => {
      const score = averageScore(students, term)
      return { id: term, label: copy.t(term), count: score ?? 0, value: score === null ? '—' : copy.decimal(score) + '%' }
    })} />
  </Card>
}

function HomeworkProgress({ homework }: Pick<ClassTeacherOverview, 'homework'>) {
  const copy = useAcademicCopy()
  const summary = homeworkCompletion(homework)
  return <Card>
    <CardHeader title={copy.t('homeworkCompletion')} subtitle={copy.t('classHomeworkTotal')} />
    <p className="class-homework-score">{summary.rate === null ? '—' : copy.decimal(summary.rate) + '%'}
      <span>{copy.t('completionCount', { submitted: copy.number(summary.submitted), assigned: copy.number(summary.assigned) })}</span></p>
    <DistributionList total={100} rows={homework.map((item) => ({
      id: item.id, label: copy.t(item.title), count: item.assigned ? 100 * item.submitted / item.assigned : 0,
      value: copy.number(item.submitted) + '/' + copy.number(item.assigned), detail: copy.t(item.subject),
    }))} />
  </Card>
}

function RosterAlerts({ students }: Pick<ClassTeacherOverview, 'students'>) {
  const copy = useAcademicCopy()
  const alerts = students.filter((student) => student.status !== 'present')
  return <Card>
    <CardHeader title={copy.t('attendanceAlerts')} />
    {alerts.length ? <ul className="academic-list academic-plain-list">{alerts.map((student) => <li key={student.id}>
      <span className="academic-item-copy"><strong>{copy.name(student.name)}</strong><small>{copy.t('rollNumber')} {copy.number(student.roll)}</small></span>
      <Badge tone={student.status === 'late' ? 'warning' : 'error'}>{copy.t(student.status)}</Badge>
    </li>)}</ul> : <Feedback status="success" title={copy.t('noAttendanceAlerts')} />}
  </Card>
}

function Leaves({ data, command, href }: { data: ClassTeacherOverview; command: AcademicCommand; href?: string }) {
  const copy = useAcademicCopy()
  const [selected, setSelected] = useState<LeaveRequest>()
  const learner = data.students.find((student) => student.id === selected?.studentId)
  return <Card>
    <CardHeader title={copy.t('leaveRequests')} subtitle={copy.t('pendingCount', { count: copy.number(data.leave.filter((item) => !item.approved).length) })}
      action={href && <ShowModuleLink href={href} />} />
    {data.leave.length ? <ul className="academic-list">{data.leave.map((item) => {
      const student = data.students.find(({ id }) => id === item.studentId)
      if (!student) return null
      return <li key={item.id}><Button variant="quiet" onClick={() => setSelected(item)}>
        <span className="academic-item-copy"><strong>{copy.name(student.name)}</strong><small>{copy.shortDate(item.date)}</small></span>
        <Badge tone={item.approved ? 'success' : 'warning'}>{copy.t(item.approved ? 'confirmed' : 'pending')}</Badge>
      </Button></li>
    })}</ul> : <Feedback status="empty" title={copy.t('noLeaveRequests')} />}
    {selected && learner && <Dialog title={copy.t('leaveRequests') + ' · ' + copy.name(learner.name)} onClose={() => setSelected(undefined)}>
      <div className="academic-dialog-content">
        <p>{copy.t('classLeavePreview', { name: copy.name(learner.name) })}</p>
        <p className="hc-caption">{copy.shortDate(selected.date)}</p>
        {selected.approved ? <Badge tone="success">{copy.t('confirmed')}</Badge> :
          <DemoCommandButton action={{ kind: 'leave', id: selected.id }} command={command} onSaved={() => setSelected(undefined)}>{copy.t('approveSample')}</DemoCommandButton>}
      </div>
    </Dialog>}
  </Card>
}

function GuardianPreview({ data, command }: { data: ClassTeacherOverview; command: AcademicCommand }) {
  const copy = useAcademicCopy()
  const [open, setOpen] = useState(false)
  const [studentId, setStudentId] = useState(data.students[0]?.id ?? '')
  const [template, setTemplate] = useState<DraftTemplate>(data.drafts[studentId] ?? 'attendanceDraft')
  const learner = data.students.find(({ id }) => id === studentId)
  return <Card>
    <CardHeader title={copy.t('guardians')} subtitle={copy.t('guardianChannelDetail')} />
    <div className="academic-inline-action">
      {learner && <Button onClick={() => setOpen(true)}><Icon name="megaphone" />{copy.t('draftGuardianNote')}</Button>}
      {Object.keys(data.drafts).length > 0 && <Badge tone="success">{copy.t('draftOnFile')}</Badge>}
    </div>
    {open && learner && <Dialog title={copy.t('guardianDraftFor', { name: copy.name(learner.name) })} onClose={() => setOpen(false)}>
      <div className="academic-dialog-content">
        <div className="academic-filters">
          <Select label={copy.t('chooseLearner')} value={studentId} onChange={(event) => {
            setStudentId(event.target.value)
            setTemplate(data.drafts[event.target.value] ?? 'attendanceDraft')
          }}>
            {data.students.map((student) => <option key={student.id} value={student.id}>{copy.name(student.name)}</option>)}
          </Select>
          <Select label={copy.t('draftTemplate')} value={template}
            onChange={(event) => setTemplate(draftTemplates.find((item) => item === event.target.value) ?? 'attendanceDraft')}>
            {draftTemplates.map((item) => <option key={item} value={item}>{copy.t(item)}</option>)}
          </Select>
        </div>
        <p className="academic-draft-preview">{copy.t(template === 'attendanceDraft' ? 'attendanceDraftBody' : 'homeworkDraftBody')}</p>
        <p className="hc-caption">{copy.t('draftPreviewOnly')}</p>
        <DemoCommandButton action={{ kind: 'draft', studentId, template }} command={command} onSaved={() => setOpen(false)}>{copy.t('saveDraft')}</DemoCommandButton>
      </div>
    </Dialog>}
  </Card>
}

export function ClassTeacher({ data, command, href, module }: { data: ClassTeacherOverview; command: AcademicCommand; href: AcademicHref; module?: string }) {
  const copy = useAcademicCopy()
  const [editing, setEditing] = useState(false)
  const { section, students, homework, agenda } = data
  const openAttendance = <Button variant="primary" onClick={() => setEditing(true)}><Icon name="attendance" />{copy.t('markAttendance')}</Button>
  const rollCallDialog = editing && <RollCallDialog section={section} students={students} command={command} onClose={() => setEditing(false)} />
  if (module === 'students') return <><Roster section={section} students={students} action={openAttendance} />{rollCallDialog}</>
  if (module === 'attendance') return <AssignedAttendance sections={[section]} students={students} date={data.date} command={command} />
  if (module === 'performance') return <ClassResults students={students} />
  if (module === 'homework') return <HomeworkProgress homework={homework} />
  if (module === 'leave') return <Leaves data={data} command={command} />
  if (module === 'guardians') return <GuardianPreview data={data} command={command} />
  if (module === 'calendar' || module === 'notices') return <AgendaPanel items={agenda} sections={[section]} title={module === 'notices' ? 'classNotices' : 'academicCalendar'}
    kind={module === 'notices' ? 'notice' : undefined} />

  return <>
    <AcademicHeader title="classTeacherOverview" school={data.schoolName} date={data.date} action={openAttendance} />
    <section className="class-summary">
      <div><p>{copy.t('roomLabel', { room: copy.number(section.room) })}</p>
        <h2>{copy.section(section)}</h2><span>{copy.t('classOwnerDetail', { count: copy.number(students.length) })}</span></div>
      <RollCounts rollCall={sectionRollCall(students, data.date)} />
    </section>
    <div className="academic-pair class-pair">
      <Roster section={section} students={students} />
      <div className="academic-stack"><RosterAlerts students={students} /><Leaves data={data} command={command} href={href('leave')} /></div>
    </div>
    <div className="academic-pair"><ClassResults students={students} /><HomeworkProgress homework={homework} /></div>
    <div className="academic-pair"><GuardianPreview data={data} command={command} />
      <AgendaPanel items={agenda} sections={[section]} title="classNotices" kind="notice" href={href('notices')} compact /></div>
    {rollCallDialog}
  </>
}
