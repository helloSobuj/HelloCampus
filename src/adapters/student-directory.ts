import { demoSchoolData } from './demo-school-data.ts'
import type { StudentDirectoryEntry } from '../core/student-directory.ts'

export function studentDirectory(tenantId: string): StudentDirectoryEntry[] {
  const { students, sections } = demoSchoolData(tenantId)
  const byId = new Map(sections.map((section) => [section.id, section]))
  return students.map((student) => ({ student, section: byId.get(student.sectionId)! }))
    .sort((a, b) => a.section.grade - b.section.grade
      || a.section.letter.localeCompare(b.section.letter)
      || a.student.roll - b.student.roll)
}
