import type { Fees } from '../core/school-dashboard.ts'

const months = [
  ['2026-07-01', .75, 1.15], ['2026-08-01', .86, 1.38], ['2026-09-01', .95, .88],
  ['2026-10-01', .9, .96], ['2026-11-01', .82, 1.22], ['2026-12-01', 1, 1],
] as const

export function sampleFeeHistory(current: Fees) {
  return months.map(([date, collected, outstanding]) => ({
    date,
    collected: Math.round(current.collected * collected),
    outstanding: Math.round(current.outstanding * outstanding),
  }))
}
