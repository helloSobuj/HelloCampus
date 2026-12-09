import type { TranslationKey } from '../shared/i18n/resources.ts'

export const schoolRoles = [
  'school-admin', 'principal', 'teacher', 'class-teacher', 'finance-officer',
  'admissions-officer', 'guardian', 'student', 'librarian', 'hr-officer',
  'transport-officer', 'hostel-warden', 'health-officer', 'inventory-officer',
] as const

export type SchoolRole = (typeof schoolRoles)[number]
export type Role = 'super-admin' | SchoolRole

export interface DemoProfile<R extends Role = Role> {
  userId: string
  name: TranslationKey
  initials: string
  role: R
}

interface DemoWorkspace<R extends Role> {
  mode: 'demo'
  profile: DemoProfile<R>
}

export interface ProviderWorkspace extends DemoWorkspace<'super-admin'> {
  scope: 'provider'
  providerId: 'hellocampus'
}

export interface SchoolWorkspace<R extends SchoolRole = SchoolRole> extends DemoWorkspace<R> {
  scope: 'school'
  tenantId: string
}

export type Workspace = ProviderWorkspace | SchoolWorkspace

export interface DashboardReader<Context extends Workspace, Data> {
  load(context: Context, signal?: AbortSignal): Promise<Data>
}

export class UnknownTenant extends Error {
  readonly tenantId: string

  constructor(tenantId: string) {
    super('Unknown demo tenant')
    this.name = 'UnknownTenant'
    this.tenantId = tenantId
  }
}

export function isSchoolRole(role: string): role is SchoolRole {
  return schoolRoles.some((known) => role === known)
}

export function isSchoolAdmin(context: SchoolWorkspace): context is SchoolWorkspace<'school-admin'> {
  return context.profile.role === 'school-admin'
}

export function schoolActorId(tenantId: string, role: SchoolRole) {
  return 'sample:' + tenantId + ':' + role
}

export function dashboardKey(context: Workspace) {
  return [
    'demo-dashboard', context.scope,
    context.scope === 'provider' ? context.providerId : context.tenantId,
    context.profile.role, context.profile.userId,
  ] as const
}
