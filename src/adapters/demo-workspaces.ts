import { demoSchools } from './school-dashboard.ts'
import { isSchoolAdmin, isSchoolRole, schoolActorId, UnknownTenant } from '../core/workspace.ts'
import type { ProviderWorkspace, SchoolRole, SchoolWorkspace } from '../core/workspace.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'

export const providerWorkspace: ProviderWorkspace = {
  mode: 'demo', scope: 'provider', providerId: 'hellocampus',
  profile: { userId: 'sample-provider-operator', role: 'super-admin', name: 'providerOperatorName', initials: 'NC' },
}

const profileNames: Partial<Record<SchoolRole, { name: TranslationKey; initials: string }>> = {
  'school-admin': { name: 'rAhmed', initials: 'RA' },
  principal: { name: 'principalActor', initials: 'SK' },
  teacher: { name: 'teacherActor', initials: 'MN' },
  'class-teacher': { name: 'classTeacherActor', initials: 'TJ' },
}

type SchoolResolution =
  | { status: 'unknown-role' }
  | { status: 'unknown-tenant'; role: SchoolRole }
  | { status: 'ready'; context: SchoolWorkspace; school: (typeof demoSchools)[number] }

export function resolveSchoolWorkspace(role: string, tenantId: string): SchoolResolution {
  if (!isSchoolRole(role)) return { status: 'unknown-role' }
  const school = demoSchools.find((candidate) => candidate.id === tenantId)
  if (!school) return { status: 'unknown-tenant', role }
  return { status: 'ready', school, context: {
    mode: 'demo', scope: 'school', tenantId,
    profile: {
      userId: schoolActorId(tenantId, role),
      ...(profileNames[role] ?? { name: 'sampleSchoolUser', initials: 'DS' }),
      role,
    },
  } }
}

export function schoolAdminWorkspace(tenantId: string): SchoolWorkspace<'school-admin'> {
  const workspace = resolveSchoolWorkspace('school-admin', tenantId)
  if (workspace.status !== 'ready' || !isSchoolAdmin(workspace.context)) throw new UnknownTenant(tenantId)
  return workspace.context
}
