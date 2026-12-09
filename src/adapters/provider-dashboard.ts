import type { PlanId, ProviderDashboardService, ProviderSnapshot, SchoolRegistration } from '../core/provider-dashboard.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'
import { demoSchools } from './school-dashboard.ts'

export const months = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'] as const

const registrations = [
  ['2026-07', [2, 10, 16, 25]], ['2026-08', [1, 9, 15, 24]], ['2026-09', [4, 13, 23]],
  ['2026-10', [2, 12, 20, 27]], ['2026-11', [3, 9, 17, 20, 28]], ['2026-12', [1, 3, 5, 8]],
] as const

const planMix = ['professional', 'basic', 'free', 'basic', 'free', 'professional', 'enterprise'] as const satisfies readonly PlanId[]

function seedSchools(): SchoolRegistration[] {
  return registrations.flatMap(([month, days]) => days.map((day) => month + '-' + String(day).padStart(2, '0')))
    .map((date, index) => {
      const sample = demoSchools[index]
      const students = sample?.enrollment ?? 260 + ((index + 1) * 73) % 990
      return {
        id: sample?.id ?? 'campus-' + (index + 1), ordinal: index + 1,
        name: sample?.name ?? 'sampleCampus', registeredAt: date,
        active: index % 5 !== 4, plan: planMix[index % planMix.length]!,
        students, users: students + Math.round(students * .29),
      }
    })
}

export function sampleRegistration(schools: SchoolRegistration[], date: string): SchoolRegistration {
  const ordinal = Math.max(0, ...schools.map((school) => school.ordinal)) + 1
  return { id: 'campus-' + ordinal, ordinal, name: 'sampleCampus', registeredAt: date, active: true, plan: 'free', students: 0, users: 0 }
}

export const plugins = [
  { id: 'attendance', label: 'attendancePlugin', every: 6, actionsPerSchool: 94 },
  { id: 'notices', label: 'noticesPlugin', every: 4, actionsPerSchool: 57 },
  { id: 'library', label: 'libraryPlugin', every: 3, actionsPerSchool: 42 },
  { id: 'transport', label: 'transportPlugin', every: 2, actionsPerSchool: 22 },
] as const satisfies readonly { id: string; label: TranslationKey; every: number; actionsPerSchool: number }[]

export function pluginUsage(schools: SchoolRegistration[]) {
  return plugins.map((plugin, index) => {
    const enabled = schools.filter((school) => school.active && school.users > 0 && (index < 2
      ? school.ordinal % plugin.every !== 0
      : school.ordinal % plugin.every === 0)).length
    return { ...plugin, enabled, actions: enabled * plugin.actionsPerSchool }
  })
}

export const providerDashboardService: ProviderDashboardService = {
  async load(context, signal): Promise<ProviderSnapshot> {
    signal?.throwIfAborted()
    if (context.providerId !== 'hellocampus') throw new Error('Unknown demo provider')
    return {
      date: '2026-12-09', lastCheck: '2026-12-09T10:30:00+06:00', schools: seedSchools(),
      tickets: [
        { id: 'SUP-103', subject: 'ticketEnrollment', schoolId: 'campus-24', resolved: false },
        { id: 'SUP-102', subject: 'ticketInvoice', schoolId: 'dhaka', resolved: false },
        { id: 'SUP-101', subject: 'ticketNotice', schoolId: 'meghna', resolved: true },
      ],
      alerts: [
        { id: 'queue', subject: 'alertQueue', detail: 'alertQueueDetail', acknowledged: false },
        { id: 'renewals', subject: 'alertRenewals', detail: 'alertRenewalsDetail', acknowledged: false },
      ],
      services: [
        { id: 'web', label: 'demoWeb', status: 'operational' },
        { id: 'reports', label: 'demoReports', status: 'degraded' },
        { id: 'storage', label: 'demoStorage', status: 'operational' },
      ],
    }
  },
}
