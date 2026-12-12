import type { TranslationKey } from '../shared/i18n/resources.ts'
import { schoolActorId, UnknownTenant } from '../core/workspace.ts'
import { makeAcademicFixture } from './academic-fixtures.ts'
import { demoSchools } from './school-dashboard.ts'

export function teacherDirectory(tenantId: string) {
  const school = demoSchools.find(({ id }) => id === tenantId)
  if (!school) throw new UnknownTenant(tenantId)
  const { sections, lessons, tasks } = makeAcademicFixture(school)
  const staff = [
    { id: schoolActorId(tenantId, 'teacher'), name: 'teacherActor', role: 'teacher', portrait: 'noor' },
    { id: schoolActorId(tenantId, 'class-teacher'), name: 'classTeacherActor', role: 'classTeacher', portrait: 'jahan' },
    { id: schoolActorId(tenantId, 'school-admin') + ':sample-teacher', name: 'sampleTeacherRahman', role: 'teacher', portrait: 'rahman' },
  ] as const satisfies readonly { id: string; name: TranslationKey; role: TranslationKey; portrait: string }[]

  return staff.map((teacher) => ({
    ...teacher,
    photoUrl: '/teacher-portraits/' + teacher.portrait + '.webp',
    sections: sections.filter(({ teacherId, classTeacherId }) => teacher.id === teacherId || teacher.id === classTeacherId),
    subjects: [...new Set([...lessons, ...tasks].filter(({ teacherId }) => teacher.id === teacherId).map(({ subject }) => subject))],
  }))
}
