import type { LocalizedName, TranslationKey } from '../shared/i18n/resources.ts'
import type { DashboardReader, SchoolRole, SchoolWorkspace } from './workspace.ts'
import type { Fees, RollCall } from './school-dashboard.ts'

export const academicRoles = ['principal', 'teacher', 'class-teacher'] as const
export type AcademicRole = (typeof academicRoles)[number]
export type AcademicContext = SchoolWorkspace<AcademicRole>

export function isAcademicWorkspace(context: SchoolWorkspace): context is AcademicContext {
  return academicRoles.some((role: SchoolRole) => role === context.profile.role)
}

export const rollStatuses = ['present', 'late', 'absent'] as const
export type RollStatus = (typeof rollStatuses)[number]
export const terms = ['currentTerm', 'previousTerm'] as const
export type Term = (typeof terms)[number]
export const draftTemplates = ['attendanceDraft', 'homeworkDraft'] as const
export type DraftTemplate = (typeof draftTemplates)[number]

export interface Section {
  id: string
  grade: number
  letter: 'a' | 'b' | 'c' | 'd'
  room: number
  teacherId: string
  classTeacherId?: string
}

export interface RosterStudent {
  id: string
  sectionId: string
  name: LocalizedName | TranslationKey
  roll: number
  status: RollStatus
}

export interface Student extends RosterStudent {
  photoUrl?: string
  results: Record<Term, number>
}

export type SubjectId = 'mathematics' | 'science' | 'banglaSubject'

export interface Lesson {
  id: string
  teacherId: string
  sectionId: string
  subject: SubjectId
  title: TranslationKey
  startsAt: string
  endsAt: string
}

export interface TeachingTask {
  id: string
  teacherId: string
  sectionId: string
  subject: SubjectId
  kind: 'homework' | 'marks'
  title: TranslationKey
  assigned: number
  submitted: number
  pending: number
  due: string
}

export interface AgendaItem {
  id: string
  kind: 'exam' | 'event' | 'notice'
  title: TranslationKey
  date: string
  sectionId?: string
  subject?: SubjectId
}

export interface AcademicApproval {
  id: string
  title: TranslationKey
  approved: boolean
}

export interface LeaveRequest {
  id: string
  studentId: string
  date: string
  approved: boolean
}

interface OverviewBase {
  date: string
  schoolName: TranslationKey
  agenda: AgendaItem[]
}

export interface SectionReport {
  section: Section
  rollCall: RollCall
  average: Record<Term, number | null>
}

export interface PrincipalOverview extends OverviewBase {
  role: 'principal'
  schoolAttendance: RollCall
  teachers: number
  teachersOnCampus: number
  sections: number
  fees: Fees
  comparison: SectionReport[]
  approvals: AcademicApproval[]
}

export interface TeacherOverview extends OverviewBase {
  role: 'teacher'
  sections: Section[]
  students: RosterStudent[]
  lessons: Lesson[]
  tasks: TeachingTask[]
}

export interface ClassTeacherOverview extends OverviewBase {
  role: 'class-teacher'
  section: Section
  students: Student[]
  homework: TeachingTask[]
  leave: LeaveRequest[]
  drafts: Partial<Record<string, DraftTemplate>>
}

export type AcademicOverview = PrincipalOverview | TeacherOverview | ClassTeacherOverview

export type AcademicAction =
  | { kind: 'roll-call'; sectionId: string; entries: { studentId: string; status: RollStatus }[] }
  | { kind: 'review-task'; id: string }
  | { kind: 'approve'; id: string }
  | { kind: 'leave'; id: string }
  | { kind: 'draft'; studentId: string; template: DraftTemplate }

export interface AcademicDashboardService extends DashboardReader<AcademicContext, AcademicOverview> {
  apply(context: AcademicContext, action: AcademicAction): Promise<void>
}

export function sectionRollCall(students: readonly Pick<RosterStudent, 'status'>[], date: string): RollCall {
  const counts = { date, present: 0, late: 0, absent: 0 }
  for (const student of students) counts[student.status]++
  return counts
}

export function averageScore(students: readonly Student[], term: Term) {
  return students.length ? students.reduce((sum, student) => sum + student.results[term], 0) / students.length : null
}

export function homeworkCompletion(tasks: readonly TeachingTask[]) {
  const assigned = tasks.reduce((sum, task) => sum + task.assigned, 0)
  const submitted = tasks.reduce((sum, task) => sum + task.submitted, 0)
  return { assigned, submitted, rate: assigned ? 100 * submitted / assigned : null }
}
