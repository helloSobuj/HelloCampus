import { academicDate, makeAcademicFixture } from './academic-fixtures.ts'
import { demoSchools } from './school-dashboard.ts'
import { UnknownTenant, schoolActorId } from '../core/workspace.ts'
import type { SubjectId } from '../core/academic-dashboard.ts'
import type { TeacherDirectoryEntry, TeacherKind } from '../core/teacher-directory.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'

interface TeacherSpec {
  name: TranslationKey
  teacherId: string
  role: TeacherKind
  lessonsToday: number
}

const subjectCycle: SubjectId[] = ['mathematics', 'science', 'banglaSubject']

export function teacherDirectory(tenantId: string): TeacherDirectoryEntry[] {
  const school = demoSchools.find((item) => item.id === tenantId)
  if (!school) throw new UnknownTenant(tenantId)
  const fixture = makeAcademicFixture(school)
  const specs: TeacherSpec[] = [
    { name: 'teacherActor', teacherId: schoolActorId(tenantId, 'teacher'), role: 'teacher', lessonsToday: 3 },
    { name: 'classTeacherActor', teacherId: schoolActorId(tenantId, 'class-teacher'), role: 'class-teacher', lessonsToday: 1 },
    { name: 'teacherImran', teacherId: schoolActorId(tenantId, 'school-admin') + ':sample-teacher', role: 'teacher', lessonsToday: 0 },
    { name: 'teacherFarhana', teacherId: tenantId + ':teacher:farhana', role: 'teacher', lessonsToday: 3 },
    { name: 'teacherTanvir', teacherId: tenantId + ':teacher:tanvir', role: 'class-teacher', lessonsToday: 4 },
    { name: 'teacherSharmin', teacherId: tenantId + ':teacher:sharmin', role: 'teacher', lessonsToday: 3 },
    { name: 'teacherArif', teacherId: tenantId + ':teacher:arif', role: 'teacher', lessonsToday: 4 },
    { name: 'teacherNusrat', teacherId: tenantId + ':teacher:nusrat', role: 'teacher', lessonsToday: 2 },
  ]
  return specs.map((spec, index) => {
    const fixtureSections = fixture.sections.filter(
      (section) => section.teacherId === spec.teacherId || section.classTeacherId === spec.teacherId,
    )
    const syntheticSections = [fixture.sections[index % fixture.sections.length]!]
    if (index % 2 === 0) syntheticSections.push(fixture.sections[(index + 1) % fixture.sections.length]!)
    const sections = (fixtureSections.length ? fixtureSections : syntheticSections)
      .sort((a, b) => a.grade - b.grade || a.letter.localeCompare(b.letter))
    const fixtureSubjects = [...new Set([
      ...fixture.lessons.filter((lesson) => lesson.teacherId === spec.teacherId).map((lesson) => lesson.subject),
      ...fixture.tasks.filter((task) => task.teacherId === spec.teacherId).map((task) => task.subject),
    ])]
    const subjects = fixtureSubjects.length ? fixtureSubjects : [subjectCycle[index % subjectCycle.length]!]
    const fixtureLessons = fixture.lessons.filter(
      (lesson) => lesson.teacherId === spec.teacherId && lesson.startsAt.startsWith(academicDate),
    ).length
    const sectionIds = new Set(sections.map((section) => section.id))
    return {
      id: spec.teacherId,
      photoUrl: '/teacher-portraits/' + ['noor', 'jahan', 'rahman'][index % 3] + '.webp',
      name: spec.name,
      role: spec.role,
      subjects,
      sections,
      lessonsToday: fixtureLessons > 0 ? fixtureLessons : spec.lessonsToday,
      studentIds: fixture.students.filter((student) => sectionIds.has(student.sectionId)).map((student) => student.id),
      onCampus: index !== specs.length - 1,
    }
  })
}
