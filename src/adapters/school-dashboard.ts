import type { Fees, RollCall, SchoolActivity, SchoolDashboard, SchoolDashboardService, SchoolEvent } from '../core/school-dashboard.ts'
import type { SchoolColors } from '../shared/theme/theme.ts'
import { UnknownTenant } from '../core/workspace.ts'
import type { TranslationKey } from '../shared/i18n/resources.ts'

export interface DemoSchool {
  id: string
  name: TranslationKey
  colors: SchoolColors
  enrollment: number
  today: readonly [present: number, late: number]
  statistics: { sections: number; teachers: number; onCampus: number; admissions: number; fees: Fees }
  activities: readonly SchoolActivity[]
  events: readonly SchoolEvent[]
}

export const demoSchools = [
  {
    id: 'dhaka', name: 'dhakaModel', colors: {},
    enrollment: 1248, today: [1167, 36],
    statistics: { sections: 24, teachers: 76, onCampus: 72, admissions: 38, fees: { collected: 486000, outstanding: 134000 } },
    activities: [
      { title: 'class8AttendanceSubmitted', detail: 'sectionAMorningShift', time: '2026-12-07T10:18:00+06:00', module: 'attendance' },
      { title: 'decemberFeePaymentRecorded', detail: 'bkash2500', time: '2026-12-07T09:42:00+06:00', module: 'fees' },
      { title: 'examRoutinePublished', detail: 'noticeBoard', time: '2026-12-07T09:15:00+06:00', module: 'notices' },
    ],
    events: [
      { date: '2026-12-10', title: 'guardianMeeting', detail: 'schoolAuditoriumTime' },
      { date: '2026-12-13', title: 'annualExamsBegin', detail: 'classes610' },
    ],
  },
  {
    id: 'meghna', name: 'meghnaModel',
    colors: { nav: '#22283e', hero: '#2e3450', accent: '#e2c6fa', series: '#604884' },
    enrollment: 840, today: [764, 29],
    statistics: { sections: 18, teachers: 53, onCampus: 49, admissions: 24, fees: { collected: 336000, outstanding: 84000 } },
    activities: [
      { title: 'class6AttendanceSubmitted', detail: 'sectionAMorningShift', time: '2026-12-07T10:07:00+06:00', module: 'attendance' },
      { title: 'libraryHoursUpdated', detail: 'noticeBoard', time: '2026-12-07T09:20:00+06:00', module: 'notices' },
    ],
    events: [{ date: '2026-12-12', title: 'readingDay', detail: 'schoolLibraryVenue' }],
  },
] as const satisfies readonly [DemoSchool, DemoSchool]

const currentDates = ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-06', '2026-12-07']
const previousDates = ['2026-11-18', '2026-11-19', '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26']

function day(date: string, enrollment: number, present: number, late: number): RollCall {
  return { date, present, late, absent: enrollment - present - late }
}

export function dashboardFixture(school: DemoSchool): SchoolDashboard {
  const rollCalls = (dates: string[], rates: number[]) => dates.map((date, index) => {
    const offset = school.id === 'dhaka' ? 0 : -1.7
    const checkedIn = Math.round(school.enrollment * ((rates[index] ?? 0) + offset) / 100)
    const late = Math.round(checkedIn * 0.026)
    return day(date, school.enrollment, checkedIn - late, late)
  })
  const today = day('2026-12-07', school.enrollment, ...school.today)
  const earlier = rollCalls(currentDates.slice(0, -1), [91.3, 94.6, 92.2, 96.2, 97.4, 94])
  return {
    ...school.statistics, today, priorDay: earlier[5] ?? today,
    activities: [...school.activities], events: [...school.events],
    history: { current: [...earlier, today], previous: rollCalls(previousDates, [89, 92.5, 91, 95.2, 91.7, 93.1, 95.4]) },
  }
}

export const schoolDashboardService: SchoolDashboardService = {
  async load(context, signal, state = 'ready') {
    signal?.throwIfAborted()
    const school = demoSchools.find((school) => school.id === context.tenantId)
    if (!school) throw new UnknownTenant(context.tenantId)
    if (state === 'loading') {
      await new Promise<void>((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
      })
    }
    if (state === 'error') throw new Error('Simulated read failure')
    if (state === 'empty') return null
    return dashboardFixture(school)
  },
}
