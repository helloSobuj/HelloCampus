import type { TranslationKey } from '../shared/i18n/resources.ts'
import type { DashboardReader, ProviderWorkspace } from './workspace.ts'

export const plans = {
  free: { label: 'freePlan', monthly: 0 },
  basic: { label: 'basicPlan', monthly: 5900 },
  professional: { label: 'professionalPlan', monthly: 12900 },
  enterprise: { label: 'enterprisePlan', monthly: 24900 },
} as const

export type PlanId = keyof typeof plans
export const planIds = Object.keys(plans) as PlanId[]

export interface SchoolRegistration {
  id: string
  ordinal: number
  name: TranslationKey
  registeredAt: string
  active: boolean
  plan: PlanId
  students: number
  users: number
}

export interface SupportTicket {
  id: string
  subject: TranslationKey
  schoolId: string
  resolved: boolean
}

export interface OperationalAlert {
  id: string
  subject: TranslationKey
  detail: TranslationKey
  acknowledged: boolean
}

export interface ProviderSnapshot {
  date: string
  lastCheck: string
  schools: SchoolRegistration[]
  tickets: SupportTicket[]
  alerts: OperationalAlert[]
  services: { id: string; label: TranslationKey; status: 'operational' | 'degraded' }[]
}

export type ProviderDashboardService = DashboardReader<ProviderWorkspace, ProviderSnapshot>

export function summarizeProvider(schools: SchoolRegistration[]) {
  const distribution: Record<PlanId, number> = { free: 0, basic: 0, professional: 0, enterprise: 0 }
  let active = 0
  let students = 0
  let users = 0
  let mrr = 0
  for (const school of schools) {
    students += school.students
    users += school.users
    if (school.active) {
      active++
      distribution[school.plan]++
      mrr += plans[school.plan].monthly
    }
  }
  return {
    total: schools.length, active, inactive: schools.length - active, students, users, mrr,
    paid: active - distribution.free, distribution,
  }
}

export function registrationHistory(schools: SchoolRegistration[], months: readonly string[]) {
  return months.map((month) => ({
    month,
    onboarded: schools.filter((school) => school.registeredAt.startsWith(month)).length,
    cumulative: schools.filter((school) => school.registeredAt.slice(0, 7) <= month).length,
  }))
}
