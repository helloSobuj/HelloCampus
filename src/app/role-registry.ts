import { schoolRoles } from '../core/workspace'
import type { Role, SchoolRole } from '../core/workspace'
import { adminNavigation, adminPath } from '../modules/school-admin/navigation'
import { academicHeadings, academicNavigation } from '../modules/academic/navigation'
import { providerNavigation, providerPath } from '../platform/super-admin/navigation'
import type { TranslationKey } from '../shared/i18n/resources'
import type { Destination, WorkspaceNavigation } from '../shared/layout/navigation'

type RoleDefinition = {
  scope: 'provider' | 'school'
  path: string
  label: TranslationKey
  heading: TranslationKey
  navigation: WorkspaceNavigation
}

const otherModules = [
  { id: 'hr', label: 'hr', icon: 'users' }, { id: 'transport', label: 'transport', icon: 'calendar' },
  { id: 'hostel', label: 'hostel', icon: 'school' }, { id: 'student-health', label: 'health', icon: 'info' },
  { id: 'inventory', label: 'inventory', icon: 'clipboard' },
] satisfies Destination[]

const catalog = [...adminNavigation.modules, ...otherModules]

function planned(role: SchoolRole, label: TranslationKey, moduleIds: string[]): RoleDefinition {
  const modules = catalog.filter(({ id }) => moduleIds.includes(id))
  const overview = { id: '', label: 'overview', icon: 'grid' } satisfies Destination
  return {
    scope: 'school', path: '/demo/' + role, label, heading: 'roleWorkspace',
    navigation: {
      groups: [{ label: 'workspace', items: [overview, ...modules] }],
      modules, mobile: [{ ...overview, label: 'home' }, ...modules.slice(0, 3)],
    },
  }
}

export const roleRegistry = {
  'super-admin': { scope: 'provider', path: providerPath, label: 'superAdmin', heading: 'providerWorkspace', navigation: providerNavigation },
  'school-admin': { scope: 'school', path: adminPath, label: 'schoolAdmin', heading: 'adminWorkspace', navigation: adminNavigation },
  principal: { scope: 'school', path: '/demo/principal', label: 'principal', heading: academicHeadings.principal, navigation: academicNavigation.principal },
  teacher: { scope: 'school', path: '/demo/teacher', label: 'teacher', heading: academicHeadings.teacher, navigation: academicNavigation.teacher },
  'class-teacher': { scope: 'school', path: '/demo/class-teacher', label: 'classTeacher', heading: academicHeadings['class-teacher'], navigation: academicNavigation['class-teacher'] },
  'finance-officer': planned('finance-officer', 'financeOfficer', ['fees', 'students', 'activity']),
  'admissions-officer': planned('admissions-officer', 'admissionsOfficer', ['admissions', 'students', 'activity']),
  guardian: planned('guardian', 'guardian', ['attendance', 'fees', 'calendar', 'notices']),
  student: planned('student', 'student', ['academics', 'attendance', 'calendar', 'library']),
  librarian: planned('librarian', 'librarian', ['library', 'students']),
  'hr-officer': planned('hr-officer', 'hrOfficer', ['hr', 'teachers', 'attendance']),
  'transport-officer': planned('transport-officer', 'transportOfficer', ['transport', 'students']),
  'hostel-warden': planned('hostel-warden', 'hostelWarden', ['hostel', 'students', 'attendance']),
  'health-officer': planned('health-officer', 'healthOfficer', ['student-health', 'students']),
  'inventory-officer': planned('inventory-officer', 'inventoryOfficer', ['inventory', 'activity']),
} satisfies Record<Role, RoleDefinition>

export const roleOptions = (['super-admin', ...schoolRoles] as const).map((id) => ({ id, ...roleRegistry[id] }))
