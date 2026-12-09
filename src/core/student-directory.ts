import { averageScore } from './academic-dashboard.ts'
import type { Section, Student } from './academic-dashboard.ts'

export interface StudentDirectoryEntry {
  student: Student
  section: Section
}

export interface StudentDirectorySummary {
  listed: number
  present: number
  late: number
  absent: number
  attendanceRate: number | null
  currentAverage: number | null
  previousAverage: number | null
}

export function summarizeStudentDirectory(students: readonly Student[]): StudentDirectorySummary {
  const present = students.filter((student) => student.status === 'present').length
  const late = students.filter((student) => student.status === 'late').length
  const absent = students.filter((student) => student.status === 'absent').length
  return {
    listed: students.length,
    present,
    late,
    absent,
    attendanceRate: students.length ? 100 * (present + late) / students.length : null,
    currentAverage: averageScore(students, 'currentTerm'),
    previousAverage: averageScore(students, 'previousTerm'),
  }
}
