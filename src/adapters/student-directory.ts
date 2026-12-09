import { makeAcademicFixture } from './academic-fixtures.ts'
import { demoSchools } from './school-dashboard.ts'
import { UnknownTenant } from '../core/workspace.ts'
import type { StudentDirectoryEntry } from '../core/student-directory.ts'

export function studentDirectory(tenantId: string): StudentDirectoryEntry[] {
  const school = demoSchools.find((item) => item.id === tenantId)
  if (!school) throw new UnknownTenant(tenantId)
  const fixture = makeAcademicFixture(school)
  const sections = new Map(fixture.sections.map((section) => [section.id, section]))
  return fixture.students
    .map((student) => ({ student, section: sections.get(student.sectionId)! }))
    .sort((a, b) => a.section.grade - b.section.grade
      || a.section.letter.localeCompare(b.section.letter)
      || a.student.roll - b.student.roll)
}
