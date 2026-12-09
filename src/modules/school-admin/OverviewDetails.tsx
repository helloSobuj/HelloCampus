import { useState } from 'react'
import { demoSchoolData } from '../../adapters/demo-school-data'
import type { RollStatus } from '../../core/academic-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Button, Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { Dialog } from '../../shared/ui/Dialog'

export function ClassAnalytics({ school }: { school: ReturnType<typeof demoSchoolData> }) {
  const { t, number, decimal } = useCopy()
  const grades = new Map(school.sections.map(({ id, grade }) => [id, grade]))
  const counts = new Map<number, { present: number; male: number; female: number }>()
  for (const student of school.students) {
    const grade = grades.get(student.sectionId)!
    const group = counts.get(grade) ?? { present: 0, male: 0, female: 0 }
    group[student.gender]++
    if (student.status !== 'absent') group.present++
    counts.set(grade, group)
  }
  const groups = [...counts].sort(([a], [b]) => a - b)
  const largest = Math.max(1, ...groups.map(([, { male, female }]) => male + female))
  return <div className="dashboard-pair">
    <Card><CardHeader title={t('attendanceByClass')} subtitle={t('presentIncludingLate')} />
      <ul className="dashboard-bars">{groups.map(([grade, { present, male, female }]) => {
        const rate = 100 * present / (male + female)
        return <li key={grade}><span>{t('class')} {number(grade)}</span>
          <span className="dashboard-bar-track" aria-hidden="true"><span style={{ width: rate + '%' }} /></span>
          <strong>{decimal(rate)}%</strong></li>
      })}</ul>
    </Card>
    <Card><CardHeader title={t('studentsByClass')} subtitle={t('enrollmentByGender')} />
      <div className="dashboard-bar-legend"><span>{t('boys')}</span><span>{t('girls')}</span></div>
      <ul className="dashboard-bars">{groups.map(([grade, { male, female }]) =>
        <li key={grade}><span>{t('class')} {number(grade)}</span>
          <span className="dashboard-bar-track" aria-hidden="true">
            <span style={{ width: 100 * male / largest + '%' }} /><span style={{ width: 100 * female / largest + '%' }} />
          </span>
          <strong>{number(male + female)}<span className="hc-caption gender-count">{number(male)} / {number(female)}</span></strong>
        </li>)}</ul>
    </Card>
  </div>
}

export function TeacherRollCall({ school, date }: { school: ReturnType<typeof demoSchoolData>; date: string }) {
  const { t, number, name } = useCopy()
  const key = 'hc-teacher-attendance:' + school.school.id + ':' + date
  const [saved, setSaved] = useState<Record<string, RollStatus>>(() => {
    const original = Object.fromEntries(school.teachers.map((teacher) => [teacher.id, teacher.onCampus ? 'present' : 'absent']))
    try { return { ...original, ...JSON.parse(sessionStorage.getItem(key) ?? '{}') } } catch { return original }
  })
  const [draft, setDraft] = useState<Record<string, RollStatus> | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const statuses = ['present', 'late', 'absent'] as const
  return <Card>
    <CardHeader title={t('todayTeacherAttendance')} subtitle={t('simulatedWorkspace')}
      action={<Button variant="primary" onClick={() => setDraft(saved)}>{t('takeAttendance')}</Button>} />
    <dl className="dashboard-teacher-counts">{statuses.map((status) =>
      <div key={status}><dt>{t(status)}</dt><dd>{number(school.teachers.filter(({ id }) => saved[id] === status).length)}</dd></div>)}</dl>
    {confirmed && <p role="status" className="hc-caption">{t('teacherAttendanceSaved')}</p>}
    {draft && <Dialog title={t('takeAttendance')} onClose={() => setDraft(null)}>
      <form className="dashboard-teacher-form" onSubmit={(event) => {
        event.preventDefault()
        setSaved(draft)
        try { sessionStorage.setItem(key, JSON.stringify(draft)) } catch { /* Keep the in-memory preview available. */ }
        setDraft(null)
        setConfirmed(true)
      }}>
        <ul>{school.teachers.map((teacher) => <li key={teacher.id}>
          <Select label={name(teacher.name)} value={draft[teacher.id]} onChange={(event) => {
            const status = event.target.value as RollStatus
            setDraft({ ...draft, [teacher.id]: status })
          }}>{statuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}</Select>
        </li>)}</ul>
        <Button variant="primary" type="submit">{t('saveTeacherAttendance')}</Button>
      </form>
    </Dialog>}
  </Card>
}
