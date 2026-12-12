import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { teacherDirectory } from '../../adapters/teacher-directory'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { DataTable, MetricCard } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Card, Feedback, Field, Select } from '../../shared/ui/Primitives'
import { adminPath, useSchoolAdminHref } from './navigation'
import { RosterPhoto } from './RosterPhoto'

type Teacher = ReturnType<typeof teacherDirectory>[number]

export function Teachers({ tenantId, data }: { tenantId: string; data: SchoolDashboard }) {
  const href = useSchoolAdminHref()
  const { t, number } = useCopy()
  const [params] = useSearchParams()
  const teacherId = params.get('teacher')
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('all')
  const teachers = useMemo(() => teacherDirectory(tenantId), [tenantId])
  if (teacherId !== null) {
    return <TeacherProfile key={teacherId} teacher={teachers.find(({ id }) => id === teacherId)} backHref={href('teachers')} />
  }

  const subjects = [...new Set(teachers.flatMap((teacher) => teacher.subjects))]
  const query = search.trim().toLocaleLowerCase()
  const filtered = teachers.filter((teacher) =>
    (subject === 'all' || teacher.subjects.some((item) => item === subject))
    && t(teacher.name).toLocaleLowerCase().includes(query))

  return <>
    <section className="dashboard-metrics" aria-label={t('teachers')}>
      <MetricCard title={t('teachers')} value={number(data.teachers)}
        caption={t('teachersOnCampus', { count: number(data.onCampus) })} icon="users" tone="blue" to={href('teachers')} />
    </section>
    <Card>
      <div className="roster-filters">
        <Field label={t('teacherSearch')} type="search" value={search} placeholder={t('search')}
          onChange={(event) => setSearch(event.target.value)} />
        <Select label={t('teacherSubjects')} value={subject} onChange={(event) => setSubject(event.target.value)}>
          <option value="all">{t('allSubjects')}</option>
          {subjects.map((item) => <option key={item} value={item}>{t(item)}</option>)}
        </Select>
      </div>
      <p className="hc-caption">{t('sampleTeacherCount', { count: number(teachers.length) })}</p>
      {filtered.length
        ? <div className="teacher-roster"><DataTable caption={t('teacherRoster')}
            columns={[t('teacherName'), t('teacherSubjects'), t('assignedSections')]}
            rows={filtered.map((teacher) => ({
              id: teacher.id,
              values: [
                <Link className="roster-link" to={{ pathname: adminPath + '/teachers', search: new URLSearchParams({ tenant: tenantId, teacher: teacher.id }).toString() }}>
                  <RosterPhoto src={teacher.photoUrl} teacher />
                  <span><strong>{t(teacher.name)}</strong><small>{teacher.subjects.map(tSubject => t(tSubject)).join(', ')}</small></span>
                </Link>,
                teacher.subjects.map((item) => t(item)).join(', '),
                number(teacher.sections.length),
              ],
            }))} /></div>
        : <Feedback status="empty" title={t('noMatchingRows')} />}
    </Card>
  </>
}

function TeacherProfile({ teacher, backHref }: { teacher?: Teacher; backHref: string }) {
  const { t, number } = useCopy()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return <>
    <Link className="dashboard-card-link" to={backHref}><Icon name="arrow" />{t('backToTeachers')}</Link>
    <Card>
      <div className="roster-profile-heading">
        {teacher && <RosterPhoto src={teacher.photoUrl} teacher />}
        <div>
          <p className="hc-caption">{t('teacherProfile')}</p>
          <h2 ref={heading} tabIndex={-1}>{teacher ? t(teacher.name) : t('teacherUnavailable')}</h2>
        </div>
      </div>
      {teacher && <dl className="roster-profile-details">
        <div><dt>{t('teacher')}</dt><dd><Badge>{t(teacher.role)}</Badge></dd></div>
        <div><dt>{t('teacherSubjects')}</dt><dd>{teacher.subjects.map((item) => t(item)).join(', ')}</dd></div>
        <div><dt>{t('assignedSections')}</dt><dd>{teacher.sections.map(({ grade, letter }) =>
          t('classSection', { grade: number(grade), section: t(letter === 'a' ? 'sectionA' : 'sectionB') })).join(', ')}</dd></div>
      </dl>}
    </Card>
  </>
}
