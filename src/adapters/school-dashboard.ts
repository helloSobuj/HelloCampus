import type { Fees, RollCall, SchoolDashboard, SchoolDashboardService } from '../core/school-dashboard.ts'
import type { SchoolColors } from '../shared/theme/theme.ts'

export interface DemoSchool {
  id: string
  name: readonly [string, string]
  colors: SchoolColors
  enrollment: number
  today: readonly [present: number, late: number]
  statistics: { sections: number; teachers: number; onCampus: number; admissions: number; fees: Fees }
}

export const demoSchools = [
  {
    id: 'dhaka', name: ['Dhaka Model', 'ঢাকা মডেল'], colors: {},
    enrollment: 1248, today: [1167, 36],
    statistics: { sections: 24, teachers: 76, onCampus: 72, admissions: 38, fees: { collected: 486000, outstanding: 134000 } },
  },
  {
    id: 'meghna', name: ['Meghna Model', 'মেঘনা মডেল'],
    colors: { nav: '#22283e', hero: '#2e3450', accent: '#e2c6fa', series: '#604884' },
    enrollment: 840, today: [764, 29],
    statistics: { sections: 18, teachers: 53, onCampus: 49, admissions: 24, fees: { collected: 336000, outstanding: 84000 } },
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
    history: { current: [...earlier, today], previous: rollCalls(previousDates, [89, 92.5, 91, 95.2, 91.7, 93.1, 95.4]) },
  }
}

export const schoolDashboardService: SchoolDashboardService = {
  async load(schoolId, state, signal) {
    if (state === 'loading') {
      await new Promise<void>((_resolve, reject) => {
        signal?.throwIfAborted()
        signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
      })
    }
    if (state === 'error') throw new Error('Simulated read failure')
    if (state === 'empty') return null
    const school = demoSchools.find((school) => school.id === schoolId) ?? demoSchools[0]
    return dashboardFixture(school)
  },
}
