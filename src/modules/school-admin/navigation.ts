import { useSearchParams } from 'react-router'
import type { Destination, WorkspaceNavigation } from '../../shared/layout/navigation'
import { workspaceHref } from '../../shared/layout/navigation'

export const adminPath = '/demo/school-admin'

export function useSchoolAdminHref() {
  const [params] = useSearchParams()
  return (id = '') => workspaceHref(adminPath, id, params.get('tenant') ?? undefined)
}

export const workspace = [
  { id: '', label: 'overview', icon: 'grid' },
  { id: 'students', label: 'students', icon: 'student' },
  { id: 'teachers', label: 'teachers', icon: 'users' },
  { id: 'admissions', label: 'admissions', icon: 'clipboard' },
] as const satisfies readonly Destination[]

export const operations = [
  { id: 'attendance', label: 'attendance', icon: 'attendance' },
  { id: 'fees', label: 'feesAccounts', icon: 'wallet' },
  { id: 'academics', label: 'academics', icon: 'book' },
  { id: 'notices', label: 'notices', icon: 'megaphone' },
] as const satisfies readonly Destination[]

export const additional = [
  { id: 'calendar', label: 'calendar', icon: 'calendar' },
  { id: 'library', label: 'library', icon: 'book' },
  { id: 'activity', label: 'recentActivity', icon: 'clipboard' },
  { id: 'settings', label: 'settings', icon: 'settings' },
] as const satisfies readonly Destination[]

export const adminNavigation = {
  groups: [
    { label: 'workspace' as const, items: workspace },
    { label: 'schoolOperations' as const, items: operations },
  ],
  footer: additional[3],
  modules: [...workspace.slice(1), ...operations, ...additional],
  mobile: [
    { ...workspace[0], label: 'home' as const },
    workspace[1], operations[0], { ...operations[1], label: 'fees' as const },
  ],
} satisfies WorkspaceNavigation
