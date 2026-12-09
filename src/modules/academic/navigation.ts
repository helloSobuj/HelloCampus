import type { AcademicRole } from '../../core/academic-dashboard'
import type { Destination, WorkspaceNavigation } from '../../shared/layout/navigation'
import type { TranslationKey } from '../../shared/i18n/resources'

const overview = { id: '', label: 'overview', icon: 'grid' } satisfies Destination
const home = { ...overview, label: 'home' } satisfies Destination

const schedule = { id: 'schedule', label: 'academicSchedule', icon: 'calendar' } satisfies Destination
const attendance = { id: 'attendance', label: 'attendance', icon: 'attendance' } satisfies Destination
const performance = { id: 'performance', label: 'classPerformance', icon: 'trend' } satisfies Destination
const fees = { id: 'fees', label: 'feesAccounts', icon: 'wallet' } satisfies Destination
const approvals = { id: 'approvals', label: 'academicApprovals', icon: 'clipboard' } satisfies Destination
const homework = { id: 'homework', label: 'homework', icon: 'book' } satisfies Destination
const marks = { id: 'marks', label: 'marks', icon: 'clipboard' } satisfies Destination
const exams = { id: 'exams', label: 'exams', icon: 'book' } satisfies Destination
const roster = { id: 'students', label: 'roster', icon: 'student' } satisfies Destination
const guardians = { id: 'guardians', label: 'guardians', icon: 'users' } satisfies Destination
const leave = { id: 'leave', label: 'leaveRequests', icon: 'clipboard' } satisfies Destination
const calendar = { id: 'calendar', label: 'calendar', icon: 'calendar' } satisfies Destination
const notices = { id: 'notices', label: 'notices', icon: 'megaphone' } satisfies Destination
const academics = { id: 'academics', label: 'academics', icon: 'book' } satisfies Destination

export const academicHeadings = {
  principal: 'leadershipWorkspace', teacher: 'teachingWorkspace', 'class-teacher': 'classWorkspace',
} satisfies Record<AcademicRole, TranslationKey>

function navigation(primary: Destination[], secondary: Destination[], mobile: Destination[]): WorkspaceNavigation {
  return {
    groups: [{ label: 'workspace', items: [overview, ...primary] }, { label: 'schoolOperations', items: secondary }],
    modules: [...primary, ...secondary],
    mobile: [home, ...mobile],
  }
}

export const academicNavigation = {
  principal: navigation([performance, attendance, fees, approvals], [calendar, notices, academics], [performance, attendance, approvals]),
  teacher: navigation([schedule, attendance, homework, marks], [exams, calendar, notices, academics], [schedule, attendance, homework]),
  'class-teacher': navigation([roster, attendance, performance, homework], [guardians, leave, notices, calendar, academics], [roster, attendance, leave]),
} satisfies Record<AcademicRole, WorkspaceNavigation>
