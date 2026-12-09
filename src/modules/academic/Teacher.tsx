import { useState } from 'react'
import type { Section, TeacherOverview, TeachingTask } from '../../core/academic-dashboard'
import { IconChip, MetricCard } from '../../shared/data-display/DataDisplay'
import { Dialog } from '../../shared/ui/Dialog'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Card, CardHeader, Feedback, Select } from '../../shared/ui/Primitives'
import { AcademicHeader, AgendaPanel, DemoCommandButton, ShowModuleLink, useAcademicCopy } from './AcademicCommon'
import type { AcademicCommand, AcademicHref } from './AcademicCommon'
import { AssignedAttendance, RollCallDialog } from './Attendance'

function Schedule({ data, onAttendance, href }: { data: TeacherOverview; onAttendance: (section: Section) => void; href?: string }) {
  const copy = useAcademicCopy()
  const [day, setDay] = useState('today')
  const [sectionId, setSection] = useState('')
  const visible = data.lessons.filter((lesson) => (day === 'today' ? lesson.startsAt.startsWith(data.date) : !lesson.startsAt.startsWith(data.date))
    && (!sectionId || lesson.sectionId === sectionId))
  return <Card>
    <CardHeader title={copy.t('academicSchedule')} subtitle={copy.t('teachingAssignments')} action={href && <ShowModuleLink href={href} />} />
    <div className="academic-filters">
      <Select label={copy.t('dayFilter')} value={day} onChange={(event) => setDay(event.target.value)}>
        <option value="today">{copy.t('today')}</option><option value="next">{copy.t('nextSchoolDay')}</option>
      </Select>
      <Select label={copy.t('sectionFilter')} value={sectionId} onChange={(event) => setSection(event.target.value)}>
        <option value="">{copy.t('allAssignedSections')}</option>
        {data.sections.map((section) => <option value={section.id} key={section.id}>{copy.section(section)}</option>)}
      </Select>
    </div>
    {visible.length ? <ol className="academic-lessons">{visible.map((lesson) => {
      const section = data.sections.find((item) => item.id === lesson.sectionId)
      if (!section) return null
      return <li key={lesson.id}>
        <div className="lesson-time"><time dateTime={lesson.startsAt}>{copy.clock(lesson.startsAt)}</time><time dateTime={lesson.endsAt}>{copy.clock(lesson.endsAt)}</time></div>
        <div className="lesson-copy">
          <h3>{copy.t(lesson.title)}</h3>
          <p className="hc-caption">{copy.section(section)} · {copy.t('roomLabel', { room: copy.number(section.room) })}</p>
          <Badge>{copy.t(lesson.subject)}</Badge>
        </div>
        {day === 'today' && <Button variant="quiet" onClick={() => onAttendance(section)}>{copy.t('markAttendance')}</Button>}
      </li>
    })}</ol> : <Feedback status="empty" title={copy.t('noLessons')} />}
  </Card>
}

function TaskQueue({ tasks, sections, kind, command, href }: {
  tasks: TeachingTask[]; sections: Section[]; kind: TeachingTask['kind']; command: AcademicCommand; href?: string
}) {
  const copy = useAcademicCopy()
  const [opened, setOpened] = useState<TeachingTask>()
  const list = tasks.filter((item) => item.kind === kind)
  const pending = list.reduce((total, item) => total + item.pending, 0)
  const openSection = sections.find(({ id }) => id === opened?.sectionId)
  return <Card>
    <CardHeader title={copy.t(kind === 'homework' ? 'homeworkQueue' : 'marksQueue')}
      subtitle={copy.t('pendingCount', { count: copy.number(pending) })} action={href && <ShowModuleLink href={href} />} />
    {list.length ? <ul className="academic-list">{list.map((item) => <li key={item.id}>
      <Button variant="quiet" onClick={() => setOpened(item)}>
        <IconChip icon={kind === 'homework' ? 'book' : 'clipboard'} tone={kind === 'homework' ? 'blue' : 'amber'} />
        <span className="academic-item-copy"><strong>{copy.t(item.title)}</strong>
          <small>{copy.t(item.subject)} · {copy.t('taskDue', { date: copy.shortDate(item.due) })}</small></span>
        <Badge tone={item.pending ? 'warning' : 'success'}>{copy.t(item.pending ? 'pendingCount' : 'reviewed', { count: copy.number(item.pending) })}</Badge>
      </Button>
    </li>)}</ul> : <Feedback status="empty" title={copy.t('noAcademicItems')} />}
    {opened && <Dialog title={copy.t(opened.title)} onClose={() => setOpened(undefined)}>
      <div className="academic-dialog-content">
        <Badge>{copy.t(opened.kind === 'homework' ? 'reviewSubmissions' : 'reviewMarks')}</Badge>
        <p>{copy.t(opened.subject)}{openSection && ' · ' + copy.section(openSection)}</p>
        <p>{copy.t('completionCount', { submitted: copy.number(opened.submitted), assigned: copy.number(opened.assigned) })}</p>
        {opened.pending > 0
          ? <DemoCommandButton action={{ kind: 'review-task', id: opened.id }} command={command} onSaved={() => setOpened(undefined)}>{copy.t('completeReview')}</DemoCommandButton>
          : <Badge tone="success">{copy.t('reviewed')}</Badge>}
      </div>
    </Dialog>}
  </Card>
}

export function Teacher({ data, command, href, module }: { data: TeacherOverview; command: AcademicCommand; href: AcademicHref; module?: string }) {
  const copy = useAcademicCopy()
  const [active, setActive] = useState<Section>()
  const { lessons, sections, students, tasks, agenda } = data
  const todays = lessons.filter((lesson) => lesson.startsAt.startsWith(data.date))
  const firstSection = sections.find(({ id }) => id === todays[0]?.sectionId)
  const pending = (kind: TeachingTask['kind']) => tasks.filter((task) => task.kind === kind).reduce((sum, task) => sum + task.pending, 0)
  const rollCallDialog = active && <RollCallDialog section={active} students={students.filter((student) => student.sectionId === active.id)}
    command={command} onClose={() => setActive(undefined)} />
  if (module === 'schedule') return <><Schedule data={data} onAttendance={setActive} />{rollCallDialog}</>
  if (module === 'attendance') return <AssignedAttendance sections={sections} students={students} date={data.date} command={command} />
  if (module === 'homework' || module === 'marks') return <TaskQueue tasks={tasks} sections={sections} kind={module} command={command} />
  if (module === 'calendar' || module === 'notices' || module === 'exams') return <AgendaPanel items={agenda} sections={sections}
    title={module === 'notices' ? 'notices' : module === 'exams' ? 'upcomingExams' : 'academicCalendar'}
    kind={module === 'notices' ? 'notice' : module === 'exams' ? 'exam' : undefined} />

  return <>
    <AcademicHeader title="teachingToday" school={data.schoolName} date={data.date} subtitle={copy.t('teacherSupport')}
      action={firstSection && <Button variant="primary" onClick={() => setActive(firstSection)}><Icon name="attendance" />{copy.t('markAttendance')}</Button>} />
    <div className="academic-metrics academic-metrics-three">
      <MetricCard title={copy.t('lessonsToday')} value={copy.number(todays.length)} caption={copy.t('teachingAssignments')} icon="calendar" tone="blue" to={href('schedule')} />
      <MetricCard title={copy.t('submissionsToReview')} value={copy.number(pending('homework'))} caption={copy.t('homeworkQueue')} icon="book" tone="green" to={href('homework')} />
      <MetricCard title={copy.t('marksToReview')} value={copy.number(pending('marks'))} caption={copy.t('marksQueue')} icon="clipboard" tone="amber" to={href('marks')} />
    </div>
    <div className="academic-pair teaching-pair">
      <Schedule data={data} onAttendance={setActive} href={href('schedule')} />
      <div className="academic-stack">
        <TaskQueue tasks={tasks} sections={sections} kind="homework" command={command} href={href('homework')} />
        <TaskQueue tasks={tasks} sections={sections} kind="marks" command={command} href={href('marks')} />
      </div>
    </div>
    <div className="academic-pair">
      <AgendaPanel items={agenda} sections={sections} title="upcomingExams" kind="exam" href={href('calendar')} compact />
      <AgendaPanel items={agenda} sections={sections} title="notices" kind="notice" href={href('notices')} compact />
    </div>
    {rollCallDialog}
  </>
}
