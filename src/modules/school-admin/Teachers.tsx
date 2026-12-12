import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { teacherDirectory } from '../../adapters/teacher-directory'
import type { SubjectId } from '../../core/academic-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { summarizeTeacherDirectory } from '../../core/teacher-directory'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { sectionLetterKeys } from '../../shared/i18n/resources'
import type { Section } from '../../core/academic-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Badge, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { useSchoolAdminHref } from './navigation'
import { RosterPhoto } from './RosterPhoto'

const subjectOptions: SubjectId[] = ['mathematics', 'science', 'banglaSubject']

export function Teachers({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const [params] = useSearchParams()
  const teacherId = params.get('teacher')
  const { t, number } = useCopy()
  const [search, setSearch] = useState('')
  const [subjectId, setSubjectId] = useState('all')
  const entries = useMemo(() => teacherDirectory(tenantId), [tenantId])
  const summary = useMemo(() => summarizeTeacherDirectory(entries), [entries])

  if (teacherId) return <TeacherProfile teacher={entries.find(({ id }) => id === teacherId)} />

  const sectionLabel = (grade: number, letter: Section['letter']) => t('classSection', {
    grade: number(grade), section: t(sectionLetterKeys[letter]),
  })

  const query = search.trim().toLocaleLowerCase()
  const filtered = entries.filter((entry) =>
    (subjectId === 'all' || entry.subjects.includes(subjectId as SubjectId))
    && (!query || t(entry.name).toLocaleLowerCase().includes(query)
      || entry.subjects.some((subject) => t(subject).toLocaleLowerCase().includes(query))))

  return <>
    <section className="dashboard-metrics" aria-label={t('teachersSummary')}>
      <MetricCard title={t('teachers')} value={number(data.teachers)}
        caption={t('teachersOnCampus', { count: number(data.onCampus) })} icon="users" tone="blue" to={href('teachers')} />
      <MetricCard title={t('onCampus')} value={number(data.onCampus)}
        caption={t('staffOnCampus', { present: number(data.onCampus), total: number(data.teachers) })}
        icon="check" tone="green" to={href('attendance')} />
      <MetricCard title={t('lessonsToday')} value={number(summary.lessonsToday)}
        caption={t('sampleTeacherLessonsScope', { count: number(summary.listed) })} icon="book" tone="amber" to={href('academics')} />
      <MetricCard title={t('studentsTaught')} value={number(summary.studentsTaught)}
        caption={t('sampleTeacherStudentsScope', { count: number(summary.listed) })} icon="student" tone="purple" to={href('students')} />
    </section>
    <Card>
      <div className="teacher-filters">
        <Field label={t('teacherSearch')} type="search" value={search}
          onChange={(event) => setSearch(event.target.value)} placeholder={t('search')} />
        <Select label={t('subject')} value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
          <option value="all">{t('allSubjects')}</option>
          {subjectOptions.map((subject) => <option key={subject} value={subject}>{t(subject)}</option>)}
        </Select>
      </div>
      {filtered.length
        ? <DataTable caption={t('teachers')}
            columns={[t('teacher'), t('role'), t('subject'), t('assignedClasses'), t('lessonsToday'), t('studentsTaught'), t('status')]}
            rows={filtered.map((entry) => ({
              id: entry.id,
              values: [
                <Link className="roster-link" to={href('teachers') + '&' + new URLSearchParams({ teacher: entry.id })}>
                  <RosterPhoto src={entry.photoUrl} teacher />
                  <span><strong>{t(entry.name)}</strong><small>{entry.subjects.map((subject) => t(subject)).join(', ')}</small></span>
                </Link>,
                t(entry.role === 'class-teacher' ? 'classTeacher' : 'teacher'),
                entry.subjects.map((subject) => t(subject)).join(', '),
                entry.sections.map((section) => sectionLabel(section.grade, section.letter)).join(', '),
                number(entry.lessonsToday),
                number(entry.studentIds.length),
                entry.onCampus
                  ? <Badge tone="success">{t('onCampus')}</Badge>
                  : <Badge tone="error">{t('absent')}</Badge>,
              ],
            }))} />
        : <Feedback status="empty" title={t('noMatchingRows')} />}
    </Card>
  </>
}

function TeacherProfile({ teacher }: { teacher?: ReturnType<typeof teacherDirectory>[number] }) {
  const { t, number } = useCopy()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  if (!teacher) return <Feedback status="empty" title={t('teacherUnavailable')} />
  return <Card>
    <div className="roster-profile-heading"><RosterPhoto src={teacher.photoUrl} teacher /><div>
      <p className="hc-caption">{t('teacherProfile')}</p><h2 ref={heading} tabIndex={-1}>{t(teacher.name)}</h2>
    </div></div>
    <dl className="roster-profile-details">
      <div><dt>{t('role')}</dt><dd><Badge>{t(teacher.role === 'class-teacher' ? 'classTeacher' : 'teacher')}</Badge></dd></div>
      <div><dt>{t('subject')}</dt><dd>{teacher.subjects.map((subject) => t(subject)).join(', ')}</dd></div>
      <div><dt>{t('assignedClasses')}</dt><dd>{teacher.sections.map((section) => t('classSection', {
        grade: number(section.grade), section: t(sectionLetterKeys[section.letter]),
      })).join(', ')}</dd></div>
    </dl>
  </Card>
}
