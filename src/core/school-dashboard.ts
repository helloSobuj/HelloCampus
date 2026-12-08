export type AttendancePeriod = 'current' | 'previous'
export type DemoState = 'ready' | 'loading' | 'empty' | 'error'

export interface RollCall {
  date: string
  present: number
  late: number
  absent: number
}

export interface Fees {
  collected: number
  outstanding: number
}

export interface SchoolDashboard {
  today: RollCall
  priorDay: RollCall
  history: Record<AttendancePeriod, RollCall[]>
  sections: number
  teachers: number
  onCampus: number
  admissions: number
  fees: Fees
}

export interface SchoolDashboardService {
  load(schoolId: string, state: DemoState, signal?: AbortSignal): Promise<SchoolDashboard | null>
}

export function attendance(day: RollCall) {
  const total = day.present + day.late + day.absent
  return total ? 100 * (day.present + day.late) / total : null
}

export function feeTotals(fees: Fees) {
  const total = fees.collected + fees.outstanding
  return { ...fees, total, percent: total ? 100 * fees.collected / total : null }
}
