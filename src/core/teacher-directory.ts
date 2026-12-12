import type { Section, SubjectId } from './academic-dashboard.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'

export type TeacherKind = 'teacher' | 'class-teacher'

export interface TeacherDirectoryEntry {
  id: string
  photoUrl?: string
  name: TranslationKey
  role: TeacherKind
  subjects: SubjectId[]
  sections: Section[]
  lessonsToday: number
  studentIds: string[]
  onCampus: boolean
}

export interface TeacherDirectorySummary {
  listed: number
  onCampus: number
  lessonsToday: number
  studentsTaught: number
  classTeachers: number
}

export function summarizeTeacherDirectory(entries: readonly TeacherDirectoryEntry[]): TeacherDirectorySummary {
  const taught = new Set(entries.flatMap((entry) => entry.studentIds))
  return {
    listed: entries.length,
    onCampus: entries.filter((entry) => entry.onCampus).length,
    lessonsToday: entries.reduce((sum, entry) => sum + entry.lessonsToday, 0),
    studentsTaught: taught.size,
    classTeachers: entries.filter((entry) => entry.role === 'class-teacher').length,
  }
}
